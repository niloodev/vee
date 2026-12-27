//! Talks to Steam: the login in a window of its own, the whole library and the details of each game.
//! The token of the session never leaves this file.

use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tauri::ipc::Response;
use tauri::webview::{NewWindowResponse, PermissionResponse};
use tauri::{AppHandle, Manager, State, Url, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use tauri_plugin_http::reqwest::header::ACCEPT;
use tokio::sync::{oneshot, Mutex};
use tokio::time::{sleep, timeout};

use crate::remote::{self, Trouble};
use crate::steam::{self, is_app_id};
use crate::vault::Secret;

const WINDOW: &str = "steam-login";
const LOGIN: &str = "https://store.steampowered.com/login/?redir=explore%2F&redir_ssl=1";
const HOME: &str = "https://store.steampowered.com/explore/";
const STORE_HOST: &str = "store.steampowered.com";
/// The pages a login goes through. Anything else stays closed.
const HOSTS: [&str; 2] = ["steampowered.com", "steamcommunity.com"];
const API: &str = "https://api.steampowered.com";
const IMAGES: &str = "https://shared.steamstatic.com/store_item_assets/";
const ICONS: &str = "https://shared.steamstatic.com/community_assets/images/apps/";
const IMAGES_HOST: &str = "shared.steamstatic.com";
const LANGUAGES: [&str; 2] = ["english", "brazilian"];
const TOKEN: &str = "steam";
const KEY: &str = "steam-key";
const KEY_LENGTH: usize = 32;
const FOLDER: &str = "steam-login";
const LOGIN_LASTS: Duration = Duration::from_secs(15 * 60);
const REFRESH_LASTS: Duration = Duration::from_secs(30);
/// How long the page may look logged out before it renews the session by itself.
const RENEWS_IN: Duration = Duration::from_secs(8);
const LOOK_EVERY: Duration = Duration::from_millis(700);
const ANSWER_LASTS: Duration = Duration::from_secs(5);
const MAX_LIBRARY: usize = 30 * 1024 * 1024;
const MAX_ANSWER: usize = 2 * 1024 * 1024;
const MAX_IMAGE: usize = 20 * 1024 * 1024;
const MAX_KNOWN: usize = 500;
const TAGS_IN_GAME: usize = 5;
const TRIES: u32 = 3;
const GAME: u64 = 0;

/// Steam writes both in the page of who is logged in.
const READ_SESSION: &str = r##"(() => {
  const page = document.querySelector("#application_config");
  if (!page) return null;
  const read = (name) => {
    try { return JSON.parse(page.getAttribute(name) || "null") || {}; } catch { return {}; }
  };
  const user = read("data-userinfo");
  return {
    isLogged: user.logged_in === true,
    account: String(user.steamid || ""),
    token: String(read("data-store_user_config").webapi_token || ""),
  };
})()"##;

#[derive(Default)]
pub struct SteamWeb {
    /// One window at a time: the visible login and the hidden refresh share the same folder.
    window: Mutex<()>,
    /// The person changed their mind while the login was still being finished.
    is_cancelled: AtomicBool,
    tags: Mutex<HashMap<String, HashMap<u64, String>>>,
    images: Mutex<HashMap<String, Images>>,
}

#[derive(Clone, Default)]
struct Images {
    cover: Option<Url>,
    banner: Option<Url>,
    icon: Option<Url>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Session {
    is_logged: bool,
    account: String,
    token: String,
}

#[derive(Serialize)]
pub struct Account {
    id: String,
    name: String,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OwnedGame {
    id: String,
    name: String,
    minutes: u64,
    last_played: u64,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct GameDetails {
    name: String,
    summary: String,
    developer: String,
    publisher: String,
    /// Seconds since 1970, or zero.
    released: u64,
    genres: Vec<String>,
}

#[derive(Clone, Copy, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Shape {
    Cover,
    Banner,
    Icon,
}

fn is_steam(url: &Url) -> bool {
    url.scheme() == "https"
        && url.host_str().is_some_and(|host| {
            HOSTS
                .iter()
                .any(|known| host == *known || host.ends_with(&format!(".{known}")))
        })
}

fn is_account(id: &str) -> bool {
    steam::account_number(id).is_some()
}

fn folder(app: &AppHandle) -> Option<PathBuf> {
    Some(app.path().app_local_data_dir().ok()?.join(FOLDER))
}

fn open_window(app: &AppHandle, address: &str, is_visible: bool) -> Result<WebviewWindow, Trouble> {
    let address = Url::parse(address).map_err(|_| Trouble::Missing)?;
    WebviewWindowBuilder::new(app, WINDOW, WebviewUrl::External(address))
        .title("Steam")
        .inner_size(960.0, 760.0)
        .center()
        .visible(is_visible)
        .focused(is_visible)
        .skip_taskbar(!is_visible)
        .data_directory(folder(app).ok_or(Trouble::Missing)?)
        // It asks for a password and has no address bar: the title says where the page is from.
        .on_page_load(|window, page| {
            let _ = window.set_title(&format!("Steam > {}", page.url().host_str().unwrap_or("")));
        })
        .on_navigation(is_steam)
        .on_new_window(|_, _| NewWindowResponse::Deny)
        .on_download(|_, _| false)
        .on_permission_request(|_, _| PermissionResponse::Deny)
        .build()
        .map_err(|error| {
            log::error!("steam window: {error}");
            Trouble::Missing
        })
}

/// What the page says about who is logged in, or nothing while it has not loaded.
async fn look(window: &WebviewWindow) -> Option<Session> {
    let is_store = window
        .url()
        .is_ok_and(|url| url.scheme() == "https" && url.host_str() == Some(STORE_HOST));
    if !is_store {
        return None;
    }
    let (tell, told) = oneshot::channel();
    let tell = std::sync::Mutex::new(Some(tell));
    window
        .eval_with_callback(READ_SESSION, move |answer| {
            if let Some(tell) = tell.lock().ok().and_then(|mut tell| tell.take()) {
                let _ = tell.send(answer);
            }
        })
        .ok()?;
    let answer = timeout(ANSWER_LASTS, told).await.ok()?.ok()?;
    serde_json::from_str::<Option<Session>>(&answer).ok()?
}

fn is_usable(session: &Session) -> bool {
    session.is_logged && is_account(&session.account) && !session.token.is_empty()
}

/// Waits for the person to log in. Nothing when the window was closed first.
async fn wait_for_login(app: &AppHandle, window: &WebviewWindow) -> Option<Session> {
    let started = Instant::now();
    while started.elapsed() < LOGIN_LASTS {
        app.get_webview_window(WINDOW)?;
        if let Some(session) = look(window).await.filter(is_usable) {
            return Some(session);
        }
        sleep(LOOK_EVERY).await;
    }
    None
}

/// The session lasts for months and its token for a day. A hidden window gets a new one from the page.
async fn refresh(app: &AppHandle, state: &SteamWeb, account: &str) -> Result<String, Trouble> {
    let _only = state.window.try_lock().map_err(|_| Trouble::Offline)?;
    if !folder(app).is_some_and(|folder| folder.exists()) {
        return Err(Trouble::Expired);
    }
    let window = open_window(app, HOME, false)?;
    let started = Instant::now();
    let mut result = Err(Trouble::Offline);
    while started.elapsed() < REFRESH_LASTS {
        sleep(LOOK_EVERY).await;
        if app.get_webview_window(WINDOW).is_none() {
            break;
        }
        let Some(session) = look(&window).await else {
            continue;
        };
        if is_usable(&session) && session.account == account {
            result = Ok(session.token);
            break;
        }
        if is_usable(&session) || started.elapsed() > RENEWS_IN {
            result = Err(Trouble::Expired);
            break;
        }
    }
    let _ = window.destroy();
    let token = result?;
    // Without a place to keep it, the next time asks the page again.
    Secret::of(app, TOKEN).save(&token);
    Ok(token)
}

async fn call(path: &str, query: &[(&str, &str)], limit: usize) -> Result<Value, Trouble> {
    let mut tries = 0;
    loop {
        tries += 1;
        let request = remote::fixed()
            .get(format!("{API}/{path}"))
            .query(query)
            .header(ACCEPT, "application/json");
        match remote::json(request, limit).await {
            // Steam asks for a pause when there are many questions.
            Err(Trouble::Offline) if tries < TRIES => {
                sleep(Duration::from_secs(u64::from(tries) * 2)).await;
            }
            Err(trouble) => return Err(trouble),
            Ok(mut answer) => return Ok(answer["response"].take()),
        }
    }
}

fn number(value: &Value, field: &str) -> u64 {
    value.get(field).and_then(Value::as_u64).unwrap_or_default()
}

fn text(value: &Value, field: &str) -> String {
    value
        .get(field)
        .and_then(Value::as_str)
        .unwrap_or_default()
        .trim()
        .into()
}

fn owned_games(answer: &Value) -> Option<Vec<OwnedGame>> {
    if answer.get("game_count").and_then(Value::as_u64) == Some(0) {
        return Some(Vec::new());
    }
    let games = answer.get("games")?.as_array()?;
    Some(
        games
            .iter()
            .map(|game| OwnedGame {
                id: number(game, "appid").to_string(),
                name: text(game, "name"),
                minutes: number(game, "playtime_forever"),
                last_played: number(game, "rtime_last_played"),
            })
            .filter(|game| game.id != "0" && !game.name.is_empty())
            .collect(),
    )
}

/// The credential is the token of a login or a key of the person. Nothing when Steam hides the games from who asks.
async fn ask_library(
    account: &str,
    credential: (&str, &str),
) -> Result<Option<Vec<OwnedGame>>, Trouble> {
    let query = [
        credential,
        ("steamid", account),
        ("include_appinfo", "true"),
        ("include_played_free_games", "true"),
    ];
    let answer = call("IPlayerService/GetOwnedGames/v1/", &query, MAX_LIBRARY).await?;
    Ok(owned_games(&answer))
}

fn is_key(key: &str) -> bool {
    key.len() == KEY_LENGTH && key.chars().all(|char| char.is_ascii_hexdigit())
}

async fn log_in(app: &AppHandle, state: &SteamWeb) -> Result<Option<Account>, Trouble> {
    let window = open_window(app, LOGIN, true)?;
    let session = wait_for_login(app, &window).await;
    let _ = window.destroy();
    let Some(session) = session else {
        return Ok(None);
    };
    let name = name_of(&session.account, &session.token).await;
    if state.is_cancelled.load(Ordering::SeqCst) {
        return Ok(None);
    }
    if !Secret::of(app, TOKEN).save(&session.token) {
        return Err(Trouble::Missing);
    }
    // One way in at a time, and a key that stays would be used in the place of this login.
    if !Secret::of(app, KEY).delete() {
        Secret::of(app, TOKEN).delete();
        return Err(Trouble::Missing);
    }
    Ok(Some(Account {
        name,
        id: session.account,
    }))
}

async fn name_of(account: &str, token: &str) -> String {
    if let Some(name) = steam::name_of(account) {
        return name;
    }
    let query = [("access_token", token), ("steamids", account)];
    let answer = call("ISteamUser/GetPlayerSummaries/v2/", &query, MAX_ANSWER).await;
    answer
        .ok()
        .and_then(|answer| Some(text(answer.pointer("/players/0")?, "personaname")))
        .unwrap_or_default()
}

/// Without this the login window would keep Vee running after its own window is gone.
pub fn close_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(WINDOW) {
        let _ = window.destroy();
    }
}

/// Deletes the token and everything the login window kept. False when something stayed.
async fn clear_login(app: &AppHandle) -> bool {
    let is_deleted = Secret::of(app, TOKEN).delete();
    let Some(folder) = folder(app) else {
        return false;
    };
    // The browser of the window takes a moment to let go of its files.
    for _ in 0..20 {
        if !folder.exists() || std::fs::remove_dir_all(&folder).is_ok() {
            return is_deleted;
        }
        sleep(Duration::from_millis(500)).await;
    }
    false
}

/// Opens the login of Steam in its own window. Nothing when the person closes it.
#[tauri::command]
pub async fn steam_login(
    app: AppHandle,
    state: State<'_, SteamWeb>,
) -> Result<Option<Account>, Trouble> {
    let _only = state.window.try_lock().map_err(|_| Trouble::Missing)?;
    state.is_cancelled.store(false, Ordering::SeqCst);
    let had_login = Secret::of(&app, TOKEN).read().is_some();
    let result = log_in(&app, &state).await;
    // The page may have logged in without Vee: nobody would have a button to delete that.
    if !had_login && !matches!(result, Ok(Some(_))) {
        clear_login(&app).await;
    }
    result
}

#[tauri::command]
pub async fn steam_focus_login(app: AppHandle) -> Result<(), Trouble> {
    let window = app.get_webview_window(WINDOW).ok_or(Trouble::Missing)?;
    let _ = window.unminimize();
    window.set_focus().map_err(|_| Trouble::Missing)
}

#[tauri::command]
pub async fn steam_cancel_login(app: AppHandle, state: State<'_, SteamWeb>) -> Result<(), ()> {
    state.is_cancelled.store(true, Ordering::SeqCst);
    close_window(&app);
    Ok(())
}

/// Whether a key of the person reaches the games of the account. Missing when it works and Steam does not show them.
#[tauri::command]
pub async fn steam_check_key(account: String, key: String) -> Result<(), Trouble> {
    if !is_account(&account) {
        return Err(Trouble::Missing);
    }
    if !is_key(&key) {
        return Err(Trouble::Expired);
    }
    let games = ask_library(&account, ("key", &key)).await?;
    games.map(|_| ()).ok_or(Trouble::Missing)
}

/// Keeps a key already checked, in the place of the login.
#[tauri::command]
pub async fn steam_save_key(
    app: AppHandle,
    state: State<'_, SteamWeb>,
    key: String,
) -> Result<(), Trouble> {
    let _only = state.window.try_lock().map_err(|_| Trouble::Missing)?;
    if is_key(&key) && clear_login(&app).await && Secret::of(&app, KEY).save(&key) {
        Ok(())
    } else {
        Err(Trouble::Missing)
    }
}

/// Every game of the account, installed or not.
#[tauri::command]
pub async fn steam_library(
    app: AppHandle,
    state: State<'_, SteamWeb>,
    account: String,
) -> Result<Vec<OwnedGame>, Trouble> {
    if !is_account(&account) {
        return Err(Trouble::Missing);
    }
    let ask = async |name: &str, value: &str| {
        let games = ask_library(&account, (name, value)).await?;
        games.ok_or(Trouble::Offline)
    };
    if let Some(key) = Secret::of(&app, KEY).read() {
        return ask("key", &key).await;
    }
    let saved = Secret::of(&app, TOKEN).read();
    let answer = match saved {
        Some(token) => ask("access_token", &token).await,
        None => Err(Trouble::Expired),
    };
    match answer {
        Err(Trouble::Expired) => {
            let token = refresh(&app, &state, &account).await?;
            ask("access_token", &token).await
        }
        answer => answer,
    }
}

async fn tags(state: &SteamWeb, language: &str) -> HashMap<u64, String> {
    let mut known = state.tags.lock().await;
    if let Some(tags) = known.get(language) {
        return tags.clone();
    }
    let query = [("language", language)];
    let Ok(answer) = call("IStoreService/GetTagList/v1/", &query, MAX_ANSWER).await else {
        return HashMap::new();
    };
    let tags: HashMap<u64, String> = answer
        .get("tags")
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .map(|tag| (number(tag, "tagid"), text(tag, "name")))
        .filter(|(_, name)| !name.is_empty())
        .collect();
    known.insert(language.into(), tags.clone());
    tags
}

fn on_images_host(address: &str) -> Option<Url> {
    Url::parse(address)
        .ok()
        .filter(|url| url.scheme() == "https" && url.host_str() == Some(IMAGES_HOST))
}

fn images_of(id: &str, item: &Value) -> Images {
    let assets = item.get("assets").unwrap_or(&Value::Null);
    let format = text(assets, "asset_url_format");
    let asset = |names: &[&str]| {
        let file = names
            .iter()
            .map(|name| text(assets, name))
            .find(|file| !file.is_empty())?;
        on_images_host(&format!("{IMAGES}{}", format.replace("${FILENAME}", &file)))
            .filter(|_| format.contains("${FILENAME}"))
    };
    let icon = text(assets, "community_icon");
    let is_hash = !icon.is_empty() && icon.chars().all(|char| char.is_ascii_hexdigit());
    Images {
        cover: asset(&["library_capsule_2x", "library_capsule"]),
        banner: asset(&["library_hero", "main_capsule", "header"]),
        icon: is_hash
            .then(|| on_images_host(&format!("{ICONS}{id}/{icon}.jpg")))
            .flatten(),
    }
}

fn details_of(item: &Value, tags: &HashMap<u64, String>) -> GameDetails {
    let info = item.get("basic_info").unwrap_or(&Value::Null);
    let first = |field: &str| {
        info.pointer(&format!("/{field}/0"))
            .map(|company| text(company, "name"))
            .unwrap_or_default()
    };
    let release = item.get("release").unwrap_or(&Value::Null);
    let genres = item
        .get("tags")
        .and_then(Value::as_array)
        .into_iter()
        .flatten()
        .filter_map(|tag| tags.get(&number(tag, "tagid")).cloned())
        .take(TAGS_IN_GAME)
        .collect();
    GameDetails {
        name: text(item, "name"),
        summary: text(info, "short_description"),
        developer: first("developers"),
        publisher: first("publishers"),
        released: Some(number(release, "original_release_date"))
            .filter(|date| *date > 0)
            .unwrap_or_else(|| number(release, "steam_release_date")),
        genres,
    }
}

/// What the store says about a game. Missing when the store does not sell it anymore, or when it is not a game.
#[tauri::command]
pub async fn steam_details(
    state: State<'_, SteamWeb>,
    id: String,
    language: String,
) -> Result<GameDetails, Trouble> {
    if !is_app_id(&id) || !LANGUAGES.contains(&language.as_str()) {
        return Err(Trouble::Missing);
    }
    let input = json!({
        "ids": [{ "appid": id.parse::<u32>().map_err(|_| Trouble::Missing)? }],
        "context": { "language": language, "country_code": "US" },
        "data_request": {
            "include_assets": true,
            "include_basic_info": true,
            "include_release": true,
            "include_tag_count": TAGS_IN_GAME
        }
    })
    .to_string();
    let query = [("input_json", input.as_str())];
    let answer = call("IStoreBrowseService/GetItems/v1/", &query, MAX_ANSWER).await?;
    let item = answer
        .pointer("/store_items/0")
        .filter(|item| number(item, "success") == 1 && number(item, "type") == GAME)
        .ok_or(Trouble::Missing)?;
    let mut images = state.images.lock().await;
    if images.len() >= MAX_KNOWN {
        images.clear();
    }
    images.insert(id.clone(), images_of(&id, item));
    drop(images);
    Ok(details_of(item, &tags(&state, &language).await))
}

/// An image of a game already described. The window decodes it again before keeping it.
#[tauri::command]
pub async fn steam_image(
    state: State<'_, SteamWeb>,
    id: String,
    shape: Shape,
) -> Result<Response, Trouble> {
    // Not described yet, or already forgotten: worth asking again, unlike a game without the image.
    let images = state.images.lock().await.get(&id).cloned();
    let images = images.ok_or(Trouble::Offline)?;
    let url = match shape {
        Shape::Cover => images.cover,
        Shape::Banner => images.banner,
        Shape::Icon => images.icon,
    }
    .ok_or(Trouble::Missing)?;
    let request = remote::fixed().get(url).header(ACCEPT, "image/*");
    let bytes = remote::bytes(request, MAX_IMAGE).await?;
    remote::is_image(&bytes)
        .then(|| Response::new(bytes))
        .ok_or(Trouble::Missing)
}

/// Opens the page of a game in the program, or in the store when this computer does not have it.
#[tauri::command]
pub fn steam_open(id: String) -> Result<(), Trouble> {
    if !is_app_id(&id) {
        return Err(Trouble::Missing);
    }
    let address = if steam::is_here() {
        format!("steam://nav/games/details/{id}")
    } else {
        format!("https://{STORE_HOST}/app/{id}/")
    };
    tauri_plugin_opener::open_url(address, None::<&str>).map_err(|_| Trouble::Offline)
}

#[tauri::command]
pub async fn steam_forget(app: AppHandle, state: State<'_, SteamWeb>) -> Result<bool, ()> {
    close_window(&app);
    let _only = state.window.lock().await;
    state.images.lock().await.clear();
    let is_key_deleted = Secret::of(&app, KEY).delete();
    Ok(clear_login(&app).await && is_key_deleted)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn url(text: &str) -> Url {
        Url::parse(text).unwrap()
    }

    #[test]
    fn keeps_the_login_window_in_steam() {
        for text in [
            LOGIN,
            HOME,
            "https://login.steampowered.com/jwt/refresh",
            "https://steamcommunity.com/login/home",
        ] {
            assert!(is_steam(&url(text)), "{text}");
        }
        for text in [
            "http://store.steampowered.com/",
            "https://steampowered.com.evil.example/",
            "https://evilsteampowered.com/",
            "https://example.com/?u=steampowered.com",
            "file:///C:/secret.txt",
            "steam://run/1",
        ] {
            assert!(!is_steam(&url(text)), "{text}");
        }
    }

    #[test]
    fn needs_an_account_and_a_token_to_call_it_a_login() {
        let session = |is_logged, account: &str, token: &str| Session {
            is_logged,
            account: account.into(),
            token: token.into(),
        };
        assert!(is_usable(&session(true, "76561197960265729", "t")));
        assert!(!is_usable(&session(false, "76561197960265729", "t")));
        assert!(!is_usable(&session(true, "", "t")));
        assert!(!is_usable(&session(true, "76561197960265729", "")));
    }

    #[test]
    fn refuses_what_is_not_a_key_before_sending_it() {
        assert!(is_key("0123456789abcdef0123456789ABCDEF"));
        for text in [
            "",
            "0123",
            "0123456789abcdef0123456789abcdeg",
            "é123456789abcdef0123456789abcde",
        ] {
            assert!(!is_key(text), "{text}");
        }
    }

    #[test]
    fn reads_the_games_of_an_account() {
        let answer = json!({ "game_count": 3, "games": [
            { "appid": 504230, "name": "Celeste", "playtime_forever": 90, "rtime_last_played": 1700000000 },
            { "appid": 620, "name": "Portal 2" },
            { "appid": 0, "name": "?" }
        ]});
        let games = owned_games(&answer).unwrap();
        assert_eq!(games.len(), 2);
        assert_eq!((games[0].id.as_str(), games[0].minutes), ("504230", 90));
        assert_eq!((games[1].minutes, games[1].last_played), (0, 0));
        assert_eq!(owned_games(&json!({ "game_count": 0 })), Some(vec![]));
        assert_eq!(owned_games(&json!({})), None);
    }

    #[test]
    fn describes_a_game_and_finds_its_images() {
        let item = json!({
            "name": "Celeste",
            "basic_info": {
                "short_description": "Ajude Madeline.",
                "publishers": [{ "name": "Maddy" }],
                "developers": [{ "name": "EXOK" }, { "name": "Maddy" }]
            },
            "tags": [{ "tagid": 492 }, { "tagid": 1 }],
            "release": { "steam_release_date": 2, "original_release_date": 1 },
            "assets": {
                "asset_url_format": "steam/apps/504230/${FILENAME}?t=1",
                "library_capsule": "library_600x900.jpg",
                "header": "header.jpg",
                "community_icon": "04cb7aa0"
            }
        });
        let tags = HashMap::from([(492, "Indie".to_string())]);
        assert_eq!(
            details_of(&item, &tags),
            GameDetails {
                name: "Celeste".into(),
                summary: "Ajude Madeline.".into(),
                developer: "EXOK".into(),
                publisher: "Maddy".into(),
                released: 1,
                genres: vec!["Indie".into()],
            }
        );
        let images = images_of("504230", &item);
        assert_eq!(
            images.cover.unwrap().as_str(),
            "https://shared.steamstatic.com/store_item_assets/steam/apps/504230/library_600x900.jpg?t=1"
        );
        assert!(images.banner.unwrap().path().ends_with("header.jpg"));
        assert!(images.icon.unwrap().path().ends_with("504230/04cb7aa0.jpg"));
    }

    #[test]
    fn leaves_out_images_without_a_known_address() {
        let images = images_of(
            "1",
            &json!({ "assets": { "header": "header.jpg", "community_icon": "../x" } }),
        );
        assert!(images.cover.is_none() && images.banner.is_none() && images.icon.is_none());
    }
}
