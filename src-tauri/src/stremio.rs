//! Reads a Stremio account. The key of the account and the addresses of its addons, which can carry
//! secrets, never leave this file: the window gets only the library and the details of each title.

use std::collections::HashMap;
use std::time::{Duration, Instant};

use serde::Serialize;
use serde_json::{json, Value};
use tauri::{ipc::Response, AppHandle, State, Url};
use tauri_plugin_http::reqwest::header::{ACCEPT, CONTENT_TYPE};
use tokio::sync::Mutex;
use windows::core::HSTRING;
use windows::Win32::Foundation::ERROR_SUCCESS;
use windows::Win32::System::Registry::{RegGetValueW, HKEY_CLASSES_ROOT, RRF_RT_REG_SZ};

use crate::remote::{self, Trouble};
use crate::vault::Secret;

const LINK_API: &str = "https://link.stremio.com/api/v2";
const LINK_HOST: &str = "link.stremio.com";
const API: &str = "https://api.strem.io/api";
const FALLBACK: &str = "https://v3-cinemeta.strem.io/manifest.json";
const WEB: &str = "https://web.stremio.com/#/detail";
const SERVICE: &str = "stremio";
const KINDS: [&str; 2] = ["movie", "series"];
const NO_SESSION: i64 = 1;
const MAX_ANSWER: usize = 1024 * 1024;
const MAX_LIBRARY: usize = 50 * 1024 * 1024;
const MAX_DETAILS: usize = 8 * 1024 * 1024;
const MAX_IMAGE: usize = 20 * 1024 * 1024;
const MAX_ADDONS: usize = 100;
const MAX_ID: usize = 200;
/// Tried in the order of the account, before the fallback.
const MAX_TRIES: usize = 4;
const MAX_VIDEOS: usize = 20_000;
const MAX_POSTERS: usize = 500;
const ADDONS_LAST: Duration = Duration::from_secs(10 * 60);

#[derive(Default)]
pub struct Stremio {
    code: Mutex<Option<Code>>,
    addons: Mutex<Option<(Instant, Vec<Addon>)>>,
    /// By kind and id, from the last details of each title.
    images: Mutex<HashMap<(String, String), Images>>,
}

#[derive(Clone, Default)]
struct Images {
    cover: Option<Url>,
    banner: Option<Url>,
}

#[derive(Clone)]
struct Code {
    value: String,
    link: Url,
}

/// What an addon says it can describe.
#[derive(Clone, Debug, PartialEq)]
struct Addon {
    manifest: Url,
    kinds: Vec<String>,
    /// Empty accepts every id.
    prefixes: Vec<String>,
}

#[derive(Serialize)]
pub struct Account {
    id: String,
    name: String,
}

/// Only what Vee keeps. The rest of what an addon answers has its own address in the links.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
struct Meta {
    name: String,
    description: String,
    genres: Vec<String>,
    runtime: String,
    release_info: String,
    videos: Vec<Video>,
}

#[derive(Debug, PartialEq, Serialize)]
struct Video {
    id: String,
    season: u64,
    episode: u64,
    released: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Details {
    meta: Meta,
    /// False when an addon that comes first in the account did not answer.
    is_complete: bool,
}

fn is_token(text: &str, limit: usize) -> bool {
    !text.is_empty()
        && text.len() <= limit
        && text
            .chars()
            .all(|char| char.is_ascii_alphanumeric() || "-_:.".contains(char))
}

fn is_title(kind: &str, id: &str) -> bool {
    KINDS.contains(&kind) && !id.trim().is_empty() && id.len() <= MAX_ID
}

fn strings(value: &Value) -> Vec<String> {
    value
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(|text| text.as_str().map(String::from))
        .collect()
}

/// A text, or a number written as one: addons use both.
fn text_of(value: &Value, field: &str) -> String {
    match value.get(field) {
        Some(Value::String(text)) => text.trim().into(),
        Some(Value::Number(number)) => number.to_string(),
        _ => String::new(),
    }
}

fn number_of(value: &Value, field: &str) -> Option<u64> {
    let number = value.get(field)?;
    number.as_u64().or_else(|| number.as_str()?.parse().ok())
}

fn meta_of(answer: &Value) -> Meta {
    let genres = |field: &str| strings(answer.get(field).unwrap_or(&Value::Null));
    let videos = answer.get("videos").and_then(Value::as_array);
    Meta {
        name: text_of(answer, "name"),
        description: text_of(answer, "description"),
        genres: Some(genres("genres"))
            .filter(|list| !list.is_empty())
            .unwrap_or_else(|| genres("genre")),
        runtime: text_of(answer, "runtime"),
        release_info: text_of(answer, "releaseInfo"),
        videos: videos
            .into_iter()
            .flatten()
            .take(MAX_VIDEOS)
            .map(|video| Video {
                id: text_of(video, "id"),
                season: number_of(video, "season").unwrap_or_default(),
                episode: number_of(video, "episode")
                    .or_else(|| number_of(video, "number"))
                    .unwrap_or_default(),
                released: text_of(video, "released"),
            })
            .filter(|video| !video.id.is_empty())
            .collect(),
    }
}

fn images_of(answer: &Value) -> Images {
    let image = |field: &str| {
        Url::parse(&text_of(answer, field))
            .ok()
            .filter(remote::is_public_url)
    };
    Images {
        cover: image("poster"),
        banner: image("background"),
    }
}

/// The fields Vee reads from a title of the library. Its poster can be the address of an addon.
fn title_of(entry: &Value) -> Value {
    let pick = |value: &Value, fields: &[&str]| -> Value {
        fields
            .iter()
            .filter_map(|field| Some((field.to_string(), value.get(field)?.clone())))
            .collect()
    };
    let mut title = pick(entry, &["_id", "type", "name", "removed", "temp"]);
    title["state"] = pick(
        entry.get("state").unwrap_or(&Value::Null),
        &[
            "lastWatched",
            "timeOffset",
            "duration",
            "timesWatched",
            "flaggedWatched",
            "video_id",
            "watched",
        ],
    );
    title
}

fn result_of(answer: Value) -> Result<Value, Trouble> {
    if let Some(error) = answer.get("error").filter(|error| !error.is_null()) {
        let is_expired = error.get("code").and_then(Value::as_i64) == Some(NO_SESSION);
        return Err(if is_expired {
            Trouble::Expired
        } else {
            Trouble::Offline
        });
    }
    match answer {
        Value::Object(mut fields) => fields.remove("result").ok_or(Trouble::Offline),
        _ => Err(Trouble::Offline),
    }
}

async fn call(method: &str, body: Value, limit: usize) -> Result<Value, Trouble> {
    let request = remote::fixed()
        .post(format!("{API}/{method}"))
        .header(CONTENT_TYPE, "application/json")
        .body(body.to_string());
    result_of(remote::json(request, limit).await?)
}

/// The `meta` resource of an addon, or nothing when it does not describe titles.
fn describer(entry: &Value) -> Option<Addon> {
    let manifest = entry.get("manifest")?;
    let resource = manifest
        .get("resources")?
        .as_array()?
        .iter()
        .find(|resource| {
            resource.as_str().or_else(|| resource.get("name")?.as_str()) == Some("meta")
        })?;
    let own = |field: &str| {
        strings(
            resource
                .get(field)
                .or_else(|| manifest.get(field))
                .unwrap_or(&Value::Null),
        )
    };
    let url = Url::parse(entry.get("transportUrl")?.as_str()?).ok()?;
    let is_usable = remote::is_public_url(&url) && url.path().ends_with("/manifest.json");
    is_usable.then(|| Addon {
        manifest: url,
        kinds: own("types"),
        prefixes: own("idPrefixes"),
    })
}

fn describes(addon: &Addon, kind: &str, id: &str) -> bool {
    addon.kinds.iter().any(|known| known == kind)
        && (addon.prefixes.is_empty() || addon.prefixes.iter().any(|prefix| id.starts_with(prefix)))
}

fn meta_url(manifest: &Url, kind: &str, id: &str) -> Option<Url> {
    let mut url = manifest.clone();
    url.path_segments_mut()
        .ok()?
        .pop()
        .push("meta")
        .push(kind)
        .push(&format!("{id}.json"));
    Some(url)
}

async fn ask(manifest: &Url, kind: &str, id: &str) -> Result<Value, Trouble> {
    let url = meta_url(manifest, kind, id).ok_or(Trouble::Missing)?;
    let request = remote::public().get(url).header(ACCEPT, "application/json");
    match remote::json(request, MAX_DETAILS).await?.get_mut("meta") {
        Some(meta) if !text_of(meta, "name").is_empty() => Ok(meta.take()),
        _ => Err(Trouble::Missing),
    }
}

fn key(app: &AppHandle) -> Result<String, Trouble> {
    Secret::of(app, SERVICE).read().ok_or(Trouble::Expired)
}

async fn addons(app: &AppHandle, state: &Stremio) -> Result<Vec<Addon>, Trouble> {
    let mut known = state.addons.lock().await;
    if let Some((since, list)) = known.as_ref() {
        if since.elapsed() < ADDONS_LAST {
            return Ok(list.clone());
        }
    }
    let answer = call(
        "addonCollectionGet",
        json!({ "type": "AddonCollectionGet", "authKey": key(app)?, "update": false }),
        MAX_DETAILS,
    )
    .await?;
    let list: Vec<Addon> = answer
        .get("addons")
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .take(MAX_ADDONS)
        .filter_map(describer)
        .collect();
    *known = Some((Instant::now(), list.clone()));
    Ok(list)
}

fn open(address: &str) -> Result<(), Trouble> {
    tauri_plugin_opener::open_url(address, None::<&str>).map_err(|_| Trouble::Offline)
}

/// Asks for a code and opens the page where the person confirms it.
#[tauri::command]
pub async fn stremio_start(state: State<'_, Stremio>) -> Result<(), Trouble> {
    let request = remote::fixed().get(format!("{LINK_API}/create?type=Create"));
    let answer = result_of(remote::json(request, MAX_ANSWER).await?)?;
    let text = |field: &str| answer.get(field).and_then(Value::as_str);
    let value = text("code")
        .filter(|code| is_token(code, 64))
        .ok_or(Trouble::Offline)?;
    let link = text("link")
        .and_then(|link| Url::parse(link).ok())
        .filter(|link| link.scheme() == "https" && link.host_str() == Some(LINK_HOST))
        .ok_or(Trouble::Offline)?;
    let code = Code {
        value: value.into(),
        link,
    };
    *state.code.lock().await = Some(code.clone());
    open(code.link.as_str())
}

#[tauri::command]
pub async fn stremio_open_link(state: State<'_, Stremio>) -> Result<(), Trouble> {
    let code = state.code.lock().await.clone().ok_or(Trouble::Missing)?;
    open(code.link.as_str())
}

/// Forgets the code, so a late confirmation does not save an access nobody wants anymore.
#[tauri::command]
pub async fn stremio_cancel(state: State<'_, Stremio>) -> Result<(), ()> {
    *state.code.lock().await = None;
    Ok(())
}

/// Nothing while the person did not confirm. Afterwards, saves the access and says whose account it is.
#[tauri::command]
pub async fn stremio_check(
    app: AppHandle,
    state: State<'_, Stremio>,
) -> Result<Option<Account>, Trouble> {
    let code = state.code.lock().await.clone().ok_or(Trouble::Missing)?;
    let request = remote::fixed()
        .get(format!("{LINK_API}/read"))
        .query(&[("type", "Read"), ("code", &code.value)]);
    let answer = remote::json(request, MAX_ANSWER).await?;
    let Some(auth_key) = answer
        .pointer("/result/authKey")
        .and_then(Value::as_str)
        .filter(|key| !key.is_empty())
    else {
        return Ok(None);
    };
    let user = call(
        "getUser",
        json!({ "type": "GetUser", "authKey": auth_key }),
        MAX_ANSWER,
    )
    .await?;
    let text = |field: &str| user.get(field).and_then(Value::as_str).unwrap_or_default();
    let is_current = |current: &Option<Code>| {
        current
            .as_ref()
            .is_some_and(|current| current.value == code.value)
    };
    let mut current = state.code.lock().await;
    if text("_id").is_empty() || !is_current(&current) {
        return Err(Trouble::Missing);
    }
    if !Secret::of(&app, SERVICE).save(auth_key) {
        return Err(Trouble::Missing);
    }
    *current = None;
    *state.addons.lock().await = None;
    Ok(Some(Account {
        id: text("_id").into(),
        name: text("email").into(),
    }))
}

/// Everything the account ever watched or saved.
#[tauri::command]
pub async fn stremio_library(app: AppHandle) -> Result<Vec<Value>, Trouble> {
    let library = call(
        "datastoreGet",
        json!({
            "authKey": key(&app)?,
            "collection": "libraryItem",
            "ids": [],
            "all": true
        }),
        MAX_LIBRARY,
    )
    .await?;
    let titles = library.as_array().ok_or(Trouble::Offline)?;
    Ok(titles.iter().map(title_of).collect())
}

/// Keeps where the images are and hands over the rest.
async fn hand_over(
    state: &Stremio,
    (kind, id): (String, String),
    answer: Value,
    is_complete: bool,
) -> Details {
    let mut images = state.images.lock().await;
    if images.len() >= MAX_POSTERS {
        images.clear();
    }
    images.insert((kind, id), images_of(&answer));
    Details {
        meta: meta_of(&answer),
        is_complete,
    }
}

/// Describes a title with the addons of the account, in its order, and with Cinemeta when none of them can.
#[tauri::command]
pub async fn stremio_details(
    app: AppHandle,
    state: State<'_, Stremio>,
    kind: String,
    id: String,
) -> Result<Details, Trouble> {
    if !is_title(&kind, &id) {
        return Err(Trouble::Missing);
    }
    let mut is_complete = true;
    let able = addons(&app, &state).await?;
    for addon in able
        .iter()
        .filter(|addon| describes(addon, &kind, &id))
        .take(MAX_TRIES)
    {
        match ask(&addon.manifest, &kind, &id).await {
            Ok(answer) => return Ok(hand_over(&state, (kind, id), answer, is_complete).await),
            Err(Trouble::Missing) => {}
            Err(_) => is_complete = false,
        }
    }
    let fallback = Url::parse(FALLBACK).map_err(|_| Trouble::Missing)?;
    let answer = ask(&fallback, &kind, &id).await?;
    Ok(hand_over(&state, (kind, id), answer, is_complete).await)
}

/// An image of a title already described. The window decodes it again before keeping it.
#[tauri::command]
pub async fn stremio_image(
    state: State<'_, Stremio>,
    kind: String,
    id: String,
    is_banner: bool,
) -> Result<Response, Trouble> {
    let images = state.images.lock().await.get(&(kind, id)).cloned();
    let url = images
        .and_then(|images| {
            if is_banner {
                images.banner
            } else {
                images.cover
            }
        })
        .ok_or(Trouble::Missing)?;
    let request = remote::public().get(url).header(ACCEPT, "image/*");
    let bytes = remote::bytes(request, MAX_IMAGE).await?;
    remote::is_image(&bytes)
        .then(|| Response::new(bytes))
        .ok_or(Trouble::Missing)
}

/// Whether Windows knows what to do with `stremio:` links.
fn has_app() -> bool {
    let mut size = 0u32;
    let status = unsafe {
        RegGetValueW(
            HKEY_CLASSES_ROOT,
            &HSTRING::from(r"stremio\shell\open\command"),
            None,
            RRF_RT_REG_SZ,
            None,
            None,
            Some(&mut size),
        )
    };
    status == ERROR_SUCCESS && size > 2
}

fn page_of(has_app: bool, kind: &str, id: &str) -> Option<String> {
    let mut path = Url::parse("https://stremio.invalid").ok()?;
    path.path_segments_mut().ok()?.push(kind).push(id);
    if kind == "movie" {
        path.path_segments_mut().ok()?.push(id);
    }
    let base = if has_app { "stremio:///detail" } else { WEB };
    Some(format!("{base}{}", path.path()))
}

/// Opens a title in Stremio, or in its site when the app is not installed.
#[tauri::command]
pub async fn stremio_open(kind: String, id: String) -> Result<(), Trouble> {
    if !is_title(&kind, &id) {
        return Err(Trouble::Missing);
    }
    open(&page_of(has_app(), &kind, &id).ok_or(Trouble::Missing)?)
}

#[tauri::command]
pub async fn stremio_disconnect(app: AppHandle, state: State<'_, Stremio>) -> Result<bool, ()> {
    *state.code.lock().await = None;
    // The access goes first: with it still there, a question in progress would fill the list again.
    let is_deleted = Secret::of(&app, SERVICE).delete();
    *state.addons.lock().await = None;
    state.images.lock().await.clear();
    Ok(is_deleted)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn addon(transport: &str, resources: Value) -> Value {
        json!({
            "transportUrl": transport,
            "manifest": {
                "types": ["movie", "series"],
                "idPrefixes": ["tt"],
                "resources": resources
            }
        })
    }

    #[test]
    fn finds_the_addons_that_describe_titles() {
        let short = describer(&addon(
            "https://a.example/manifest.json",
            json!(["catalog", "meta"]),
        ))
        .unwrap();
        assert!(describes(&short, "series", "tt1"));
        assert!(!describes(&short, "series", "kitsu:1"));
        assert!(!describes(&short, "channel", "tt1"));

        let own = describer(&addon(
            "https://a.example/manifest.json",
            json!([{ "name": "meta", "types": ["series"], "idPrefixes": ["kitsu"] }]),
        ))
        .unwrap();
        assert!(describes(&own, "series", "kitsu:1"));
        assert!(!describes(&own, "movie", "kitsu:1"));
        assert!(!describes(&own, "series", "tt1"));
    }

    #[test]
    fn skips_addons_that_cannot_be_asked() {
        for (transport, resources) in [
            ("https://a.example/manifest.json", json!(["stream"])),
            ("http://a.example/manifest.json", json!(["meta"])),
            ("https://127.0.0.1:11470/manifest.json", json!(["meta"])),
            ("https://a.example/stremio/v1", json!(["meta"])),
            ("not an address", json!(["meta"])),
        ] {
            assert_eq!(describer(&addon(transport, resources)), None, "{transport}");
        }
        assert_eq!(describer(&json!({ "manifest": null })), None);
    }

    #[test]
    fn keeps_the_id_inside_its_place_in_the_address() {
        let manifest = Url::parse("https://a.example/conf%7Cx/manifest.json").unwrap();
        let url = meta_url(&manifest, "series", "tt1/../../x?y#z").unwrap();
        assert_eq!(
            url.as_str(),
            "https://a.example/conf%7Cx/meta/series/tt1%2F..%2F..%2Fx%3Fy%23z.json"
        );
        assert_eq!(
            meta_url(&manifest, "series", "kitsu:12").unwrap().path(),
            "/conf%7Cx/meta/series/kitsu:12.json"
        );
    }

    #[test]
    fn hands_over_only_what_vee_keeps() {
        let answer = json!({
            "name": " Dark ",
            "genre": ["Drama"],
            "runtime": 60,
            "releaseInfo": "2017-2020",
            "poster": "https://a.example/key/poster.jpg",
            "background": "http://a.example/key/background.jpg",
            "links": [{ "url": "stremio:///discover/https%3A%2F%2Fa.example%2Fkey" }],
            "videos": [
                { "id": "tt1:1:2", "season": 1, "number": "2", "thumbnail": "https://a.example/key" },
                { "season": 1 }
            ]
        });
        let meta = meta_of(&answer);
        assert_eq!(meta.name, "Dark");
        assert_eq!((meta.genres.len(), meta.runtime.as_str()), (1, "60"));
        assert_eq!(meta.videos.len(), 1);
        assert_eq!((meta.videos[0].season, meta.videos[0].episode), (1, 2));
        assert!(!serde_json::to_string(&meta).unwrap().contains("a.example"));

        let images = images_of(&answer);
        assert!(images.cover.is_some() && images.banner.is_none());
    }

    #[test]
    fn leaves_the_poster_of_the_library_behind() {
        let title = title_of(&json!({
            "_id": "tt1",
            "name": "Dark",
            "poster": "https://a.example/key/poster.jpg",
            "state": { "video_id": "tt1:1:2", "noNotif": false }
        }));
        assert_eq!(
            title,
            json!({ "_id": "tt1", "name": "Dark", "state": { "video_id": "tt1:1:2" } })
        );
        assert_eq!(title_of(&json!(null)), json!({ "state": {} }));
    }

    #[test]
    fn tells_an_expired_access_from_other_trouble() {
        let expired = json!({ "error": { "code": 1, "message": "Session does not exist" } });
        let other = json!({ "error": { "code": 101, "message": "Busy" } });
        assert_eq!(result_of(expired), Err(Trouble::Expired));
        assert_eq!(result_of(other), Err(Trouble::Offline));
        assert_eq!(result_of(json!([])), Err(Trouble::Offline));
        assert_eq!(
            result_of(json!({ "result": [1], "error": null })),
            Ok(json!([1]))
        );
    }

    #[test]
    fn opens_the_page_of_a_title() {
        assert_eq!(
            page_of(true, "series", "tt1").unwrap(),
            "stremio:///detail/series/tt1"
        );
        assert_eq!(
            page_of(false, "movie", "tt1/#a").unwrap(),
            "https://web.stremio.com/#/detail/movie/tt1%2F%23a/tt1%2F%23a"
        );
    }

    #[test]
    fn refuses_titles_of_other_kinds() {
        assert!(is_title("movie", "tt1"));
        assert!(!is_title("channel", "tt1"));
        assert!(!is_title("movie", " "));
        assert!(!is_title("movie", &"a".repeat(MAX_ID + 1)));
    }
}
