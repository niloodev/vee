//! Reads what RecompLauncher keeps on this computer: its library and its catalog.
//! `account.json`, next to them, has the access to the account of the person and is never opened.

use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use serde::de::IgnoredAny;
use serde::{Deserialize, Serialize};
use tauri::ipc::Response;
use tauri::{State, Url};
use tauri_plugin_http::reqwest::header::ACCEPT;
use tokio::sync::Mutex;
use windows::core::{w, HSTRING};
use windows::Win32::Foundation::ERROR_SUCCESS;
use windows::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_SZ};
use windows::Win32::UI::Shell::FOLDERID_RoamingAppData;

use crate::files::read_limited;
use crate::launcher::is_local_path;
use crate::remote::{self, Trouble};
use crate::shell::{is_network_drive, known_folder};

const PROGRAM: &str = "recomplauncher.exe";
const FOLDER: &str = "com.recomplauncher.app";
/// Next to the program, they tell that everything is kept in a folder there.
const PORTABLE: [&str; 2] = ["portable", "portable.txt"];
const PORTABLE_FOLDER: &str = "data";
const LIBRARY: &str = "library.json";
const CATALOG: &str = "cache/pc-catalog.json";
const IMAGES_HOST: &str = "recompstore.com";
const MAX_LIBRARY: u64 = 50 * 1024 * 1024;
const MAX_CATALOG: u64 = 100 * 1024 * 1024;
const MAX_IMAGE: usize = 20 * 1024 * 1024;
const MAX_ID: usize = 100;
const MAX_GAMES: usize = 5000;

/// The part of the library Vee uses. A file with another shape is refused whole: half an answer would look like games that are gone.
#[derive(Deserialize)]
struct Library {
    installed: HashMap<String, Installed>,
    #[serde(default)]
    removed_play_history: HashMap<String, Played>,
}

#[derive(Deserialize)]
struct Installed {
    #[serde(default)]
    name: String,
    /// The game, when the launcher could tell it from the name of the project.
    #[serde(default)]
    game: String,
    #[serde(flatten)]
    played: Played,
}

#[derive(Default, Deserialize)]
struct Played {
    #[serde(default)]
    played_secs: u64,
    #[serde(default)]
    last_played: u64,
}

#[derive(Deserialize)]
struct Catalog {
    #[serde(default)]
    apps: Vec<Listed>,
}

/// One game with another shape does not take the others with it.
#[derive(Deserialize)]
#[serde(untagged)]
enum Listed {
    Known(Box<Entry>),
    Strange(IgnoredAny),
}

impl Listed {
    fn entry(self) -> Option<Entry> {
        match self {
            Listed::Known(entry) => Some(*entry),
            Listed::Strange(_) => None,
        }
    }
}

#[derive(Clone, Default, Deserialize)]
#[serde(default)]
struct Entry {
    id: String,
    name: Option<String>,
    game: Option<String>,
    blurb: Option<String>,
    cover: Option<String>,
    hero: Option<String>,
    grid: Option<String>,
    icon: Option<String>,
    about: Option<About>,
}

#[derive(Clone, Default, Deserialize)]
#[serde(default)]
struct About {
    name: Option<String>,
    summary: Option<String>,
    developer: Option<String>,
    publisher: Option<String>,
    released: Option<String>,
    genres: Vec<String>,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RecompGame {
    id: String,
    /// Empty when neither the library nor the catalog knows it.
    name: String,
    /// The name of the port, which is not the one of the game.
    project: String,
    minutes: u64,
    /// Seconds since 1970, or zero.
    last_played: u64,
    is_installed: bool,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct RecompLibrary {
    /// Where the launcher is, to open the games with it.
    program: String,
    games: Vec<RecompGame>,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct RecompDetails {
    name: String,
    summary: String,
    developer: String,
    publisher: String,
    /// Zero when nobody knows it.
    year: u16,
    genres: Vec<String>,
}

#[derive(Clone, Copy, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Shape {
    Cover,
    Banner,
    Icon,
}

/// The catalog has thousands of games and is read again only when the launcher writes it.
#[derive(Default)]
pub struct Recomp {
    catalog: Mutex<Known>,
}

#[derive(Default)]
struct Known {
    written: Option<SystemTime>,
    asked: HashSet<String>,
    entries: HashMap<String, Entry>,
}

struct Place {
    program: PathBuf,
    folder: PathBuf,
}

/// The id goes to the command line of the launcher and to its link, so it can never look like an option or a path.
fn is_id(text: &str) -> bool {
    text.len() <= MAX_ID
        && text.starts_with(|first: char| first.is_ascii_alphanumeric())
        && text
            .chars()
            .all(|char| char.is_ascii_alphanumeric() || char == '-' || char == '_')
}

/// The program in the command Windows runs for `recomplauncher://`.
fn program_in(command: &str) -> Option<PathBuf> {
    let path = PathBuf::from(command.trim().strip_prefix('"')?.split_once('"')?.0);
    let is_launcher = path
        .file_name()
        .is_some_and(|name| name.eq_ignore_ascii_case(PROGRAM));
    (is_launcher && is_local_path(&path) && !is_network_drive(&path)).then_some(path)
}

fn link_command() -> Option<String> {
    let mut buffer = [0u16; 2048];
    let mut size = size_of_val(&buffer) as u32;
    let status = unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            w!(r"Software\Classes\recomplauncher\shell\open\command"),
            None,
            RRF_RT_REG_SZ,
            None,
            Some(buffer.as_mut_ptr() as _),
            Some(&mut size),
        )
    };
    if status != ERROR_SUCCESS {
        return None;
    }
    let end = buffer.iter().position(|&unit| unit == 0)?;
    Some(HSTRING::from_wide(&buffer[..end]).to_string_lossy())
}

fn folder_of(program: &Path) -> Option<PathBuf> {
    let beside = program.parent()?;
    if PORTABLE.iter().any(|mark| beside.join(mark).is_file()) {
        return Some(beside.join(PORTABLE_FOLDER));
    }
    Some(known_folder(&FOLDERID_RoamingAppData)?.join(FOLDER))
}

/// Nothing without RecompLauncher on this computer.
fn place() -> Option<Place> {
    let program = program_in(&link_command()?).filter(|path| path.is_file())?;
    let folder = folder_of(&program)?;
    Some(Place { program, folder })
}

fn read_library(folder: &Path) -> Result<Library, Trouble> {
    let content = read_limited(&folder.join(LIBRARY), MAX_LIBRARY).ok_or(Trouble::Offline)?;
    let library: Library = serde_json::from_slice(&content).map_err(|_| Trouble::Offline)?;
    let count = library.installed.len() + library.removed_play_history.len();
    (count <= MAX_GAMES)
        .then_some(library)
        .ok_or(Trouble::Offline)
}

fn written(path: &Path) -> Option<SystemTime> {
    fs::metadata(path).and_then(|file| file.modified()).ok()
}

/// What the catalog says about each of these games. Without a catalog there is nothing to say.
fn look_up<'a>(
    known: &'a mut Known,
    folder: &Path,
    ids: &[&str],
) -> Result<&'a HashMap<String, Entry>, Trouble> {
    let path = folder.join(CATALOG);
    let now = written(&path).ok_or(Trouble::Offline)?;
    let is_same = known.written == Some(now);
    if is_same && ids.iter().all(|id| known.asked.contains(*id)) {
        return Ok(&known.entries);
    }

    let content = read_limited(&path, MAX_CATALOG).ok_or(Trouble::Offline)?;
    let catalog: Catalog = serde_json::from_slice(&content).map_err(|_| Trouble::Offline)?;
    if !is_same {
        known.asked.clear();
    }
    known.asked.extend(ids.iter().map(|id| id.to_string()));
    known.entries = catalog
        .apps
        .into_iter()
        .filter_map(Listed::entry)
        .filter(|entry| known.asked.contains(&entry.id))
        .map(|entry| (entry.id.clone(), entry))
        .collect();
    known.written = Some(now);
    Ok(&known.entries)
}

/// The first one that says something.
fn first<'a>(texts: impl IntoIterator<Item = Option<&'a String>>) -> String {
    texts
        .into_iter()
        .flatten()
        .map(|text| text.trim())
        .find(|text| !text.is_empty())
        .unwrap_or_default()
        .into()
}

fn name_of(entry: &Entry) -> String {
    let about = entry.about.as_ref().and_then(|about| about.name.as_ref());
    first([about, entry.game.as_ref(), entry.name.as_ref()])
}

fn games_of(library: Library, entries: &HashMap<String, Entry>) -> Vec<RecompGame> {
    let Library {
        installed,
        removed_play_history: mut removed,
    } = library;
    removed.retain(|id, _| !installed.contains_key(id));

    let game = |id: String, local: &Installed, is_installed: bool| {
        let entry = entries.get(&id);
        let in_catalog = entry.map(name_of);
        RecompGame {
            name: first([in_catalog.as_ref(), Some(&local.game), Some(&local.name)]),
            project: first([
                Some(&local.name),
                entry.and_then(|entry| entry.name.as_ref()),
            ]),
            minutes: local.played.played_secs / 60,
            last_played: local.played.last_played,
            is_installed,
            id,
        }
    };
    let gone = removed.into_iter().map(|(id, played)| {
        let local = Installed {
            name: String::new(),
            game: String::new(),
            played,
        };
        game(id, &local, false)
    });
    let mut games: Vec<_> = installed
        .into_iter()
        .map(|(id, local)| game(id, &local, true))
        .chain(gone)
        .filter(|game| is_id(&game.id))
        .collect();
    games.sort_by(|a, b| a.id.cmp(&b.id));
    games
}

/// Games installed, and the ones removed that were played. Nothing without the launcher.
#[tauri::command]
pub async fn recomp_library(state: State<'_, Recomp>) -> Result<Option<RecompLibrary>, Trouble> {
    let Some(Place { program, folder }) = place() else {
        return Ok(None);
    };
    let library = read_library(&folder)?;
    let ids: Vec<&str> = library
        .installed
        .keys()
        .chain(library.removed_play_history.keys())
        .map(String::as_str)
        .collect();
    let mut known = state.catalog.lock().await;
    // The hours are worth reading even when the catalog is not there.
    let entries = look_up(&mut known, &folder, &ids).cloned();
    Ok(Some(RecompLibrary {
        program: program.to_string_lossy().into(),
        games: games_of(library, &entries.unwrap_or_default()),
    }))
}

/// Changes whenever the launcher writes its library.
#[tauri::command(async)]
pub fn recomp_stamp() -> String {
    place()
        .and_then(|Place { folder, .. }| written(&folder.join(LIBRARY)))
        .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
        .unwrap_or_default()
        .as_millis()
        .to_string()
}

fn year_in(date: &str) -> u16 {
    date.get(..4)
        .and_then(|year| year.parse().ok())
        .unwrap_or_default()
}

fn details_of(entry: &Entry) -> RecompDetails {
    let about = entry.about.clone().unwrap_or_default();
    RecompDetails {
        name: name_of(entry),
        summary: first([about.summary.as_ref(), entry.blurb.as_ref()]),
        developer: first([about.developer.as_ref()]),
        publisher: first([about.publisher.as_ref()]),
        year: year_in(about.released.as_deref().unwrap_or_default()),
        genres: about.genres,
    }
}

async fn entry_of(state: &Recomp, id: &str) -> Result<Entry, Trouble> {
    if !is_id(id) {
        return Err(Trouble::Missing);
    }
    let Place { folder, .. } = place().ok_or(Trouble::Offline)?;
    let mut known = state.catalog.lock().await;
    look_up(&mut known, &folder, &[id])?
        .get(id)
        .cloned()
        .ok_or(Trouble::Missing)
}

/// What the catalog on this computer says about a game. Missing for one the person added by hand.
#[tauri::command]
pub async fn recomp_details(
    state: State<'_, Recomp>,
    id: String,
) -> Result<RecompDetails, Trouble> {
    entry_of(&state, &id).await.map(|entry| details_of(&entry))
}

fn image_url(entry: &Entry, shape: Shape) -> Option<Url> {
    let address = match shape {
        Shape::Cover => first([entry.cover.as_ref()]),
        Shape::Banner => first([entry.hero.as_ref(), entry.grid.as_ref()]),
        Shape::Icon => first([entry.icon.as_ref()]),
    };
    Url::parse(&address).ok().filter(|url| {
        url.scheme() == "https" && url.host_str() == Some(IMAGES_HOST) && url.port().is_none()
    })
}

/// An image of a game, from the site of the catalog. The window decodes it again before keeping it.
#[tauri::command]
pub async fn recomp_image(
    state: State<'_, Recomp>,
    id: String,
    shape: Shape,
) -> Result<Response, Trouble> {
    let entry = entry_of(&state, &id).await?;
    let url = image_url(&entry, shape).ok_or(Trouble::Missing)?;
    let request = remote::fixed().get(url).header(ACCEPT, "image/*");
    let bytes = remote::bytes(request, MAX_IMAGE).await?;
    remote::is_image(&bytes)
        .then(|| Response::new(bytes))
        .ok_or(Trouble::Missing)
}

/// Opens the page of a game in the launcher.
#[tauri::command(async)]
pub fn recomp_open(id: String) -> Result<(), Trouble> {
    if !is_id(&id) || place().is_none() {
        return Err(Trouble::Missing);
    }
    tauri_plugin_opener::open_url(format!("recomplauncher://game/{id}"), None::<&str>)
        .map_err(|_| Trouble::Offline)
}

#[cfg(test)]
mod tests {
    use super::*;

    const SAVED: &str = r#"{
        "format": 4,
        "installed": {
            "ttyd": { "id": "ttyd", "name": "TTYDRecomp", "played_secs": 474, "last_played": 1798395504, "files": ["a.dll"] },
            "own-port": { "name": "My port", "game": "My game" },
            "../x": { "name": "Bad" }
        },
        "removed_play_history": {
            "recompia": { "played_secs": 1508, "last_played": 1796072484, "sessions": [[1, 95]] },
            "ttyd": { "played_secs": 9999 }
        },
        "settings": {}
    }"#;
    const LISTED: &str = r#"{ "apps": [
        {
            "id": "ttyd", "name": "TTYDRecomp", "game": "Paper Mario", "blurb": "Runs on PC.",
            "cover": "https://recompstore.com/media/cover.jpg",
            "about": {
                "name": "Paper Mario: The Thousand-Year Door", "summary": " A remake. ",
                "developer": "Intelligent Systems", "publisher": "Nintendo",
                "released": "2024-05-23", "genres": ["Adventure"]
            }
        },
        { "id": "recompia", "name": "Recompia", "game": "Pokemon Pokopia", "blurb": "Runs on PC.", "about": null },
        { "id": "strange", "name": "Strange", "about": { "genres": null } },
        { "id": "other", "name": "Other" }
    ] }"#;

    fn folder(name: &str) -> PathBuf {
        let folder = std::env::temp_dir().join(format!("vee-recomp-{name}-{}", std::process::id()));
        fs::create_dir_all(folder.join("cache")).unwrap();
        folder
    }

    fn entries() -> HashMap<String, Entry> {
        let catalog: Catalog = serde_json::from_str(LISTED).unwrap();
        let named = catalog.apps.into_iter().filter_map(Listed::entry);
        named.map(|entry| (entry.id.clone(), entry)).collect()
    }

    #[test]
    fn joins_the_installed_games_with_the_ones_removed() {
        let games = games_of(serde_json::from_str(SAVED).unwrap(), &entries());
        let game =
            |id: &str, name: &str, project: &str, minutes, last_played, is_installed| RecompGame {
                id: id.into(),
                name: name.into(),
                project: project.into(),
                minutes,
                last_played,
                is_installed,
            };
        assert_eq!(
            games,
            [
                game("own-port", "My game", "My port", 0, 0, true),
                game(
                    "recompia",
                    "Pokemon Pokopia",
                    "Recompia",
                    25,
                    1_796_072_484,
                    false
                ),
                game(
                    "ttyd",
                    "Paper Mario: The Thousand-Year Door",
                    "TTYDRecomp",
                    7,
                    1_798_395_504,
                    true
                ),
            ]
        );
    }

    #[test]
    fn keeps_the_hours_of_a_game_nobody_can_name() {
        let games = games_of(serde_json::from_str(SAVED).unwrap(), &HashMap::new());
        let gone = games.iter().find(|game| game.id == "recompia").unwrap();
        assert!(gone.name.is_empty() && gone.minutes == 25);
        let here = games.iter().find(|game| game.id == "ttyd").unwrap();
        assert_eq!(here.name, "TTYDRecomp");
    }

    #[test]
    fn refuses_a_library_it_does_not_understand() {
        let folder = folder("library");
        assert!(read_library(&folder).is_err());
        for text in [
            "{",
            "[]",
            "{}",
            r#"{ "installed": [] }"#,
            r#"{ "installed": { "a": { "played_secs": "7" } } }"#,
        ] {
            fs::write(folder.join(LIBRARY), text).unwrap();
            assert_eq!(
                read_library(&folder).err(),
                Some(Trouble::Offline),
                "{text}"
            );
        }
        fs::write(folder.join(LIBRARY), SAVED).unwrap();
        assert!(read_library(&folder).is_ok());
        fs::remove_dir_all(&folder).unwrap();
    }

    #[test]
    fn refuses_more_games_than_it_can_tell_about() {
        let folder = folder("many");
        let games: Vec<_> = (0..=MAX_GAMES)
            .map(|id| format!("\"g{id}\": {{}}"))
            .collect();
        let many = format!("{{ \"installed\": {{ {} }} }}", games.join(","));
        fs::write(folder.join(LIBRARY), many).unwrap();
        assert!(read_library(&folder).is_err());
        fs::remove_dir_all(folder).unwrap();
    }

    #[test]
    fn skips_only_the_entry_it_does_not_understand() {
        let known = entries();
        assert!(!known.contains_key("strange"));
        assert!(known.contains_key("ttyd") && known.contains_key("other"));
    }

    #[test]
    fn reads_the_catalog_again_only_when_it_has_to() {
        let folder = folder("catalog");
        let path = folder.join(CATALOG);
        let mut known = Known::default();
        assert_eq!(
            look_up(&mut known, &folder, &["ttyd"]).err(),
            Some(Trouble::Offline)
        );

        fs::write(&path, LISTED).unwrap();
        let found = look_up(&mut known, &folder, &["ttyd", "unknown"]).unwrap();
        assert_eq!(found.keys().collect::<Vec<_>>(), ["ttyd"]);

        let time = written(&path).unwrap();
        let rewrite = |text: &str, time: SystemTime| {
            fs::write(&path, text).unwrap();
            let file = fs::File::options().write(true).open(&path).unwrap();
            file.set_modified(time).unwrap();
        };
        rewrite("{", time);
        assert!(look_up(&mut known, &folder, &["ttyd", "unknown"]).is_ok());
        assert!(look_up(&mut known, &folder, &["recompia"]).is_err());

        rewrite(LISTED, time);
        assert_eq!(
            look_up(&mut known, &folder, &["recompia"]).unwrap().len(),
            2
        );
        rewrite(
            r#"{ "apps": [] }"#,
            time + std::time::Duration::from_secs(5),
        );
        assert!(look_up(&mut known, &folder, &["ttyd"]).unwrap().is_empty());
        fs::remove_dir_all(&folder).unwrap();
    }

    #[test]
    fn describes_a_game_with_what_the_catalog_has() {
        let entries = entries();
        assert_eq!(
            details_of(&entries["ttyd"]),
            RecompDetails {
                name: "Paper Mario: The Thousand-Year Door".into(),
                summary: "A remake.".into(),
                developer: "Intelligent Systems".into(),
                publisher: "Nintendo".into(),
                year: 2024,
                genres: vec!["Adventure".into()],
            }
        );
        let short = details_of(&entries["recompia"]);
        assert_eq!(
            (short.name.as_str(), short.summary.as_str(), short.year),
            ("Pokemon Pokopia", "Runs on PC.", 0)
        );
        for date in ["", "soon", "20", "é24-01"] {
            assert_eq!(year_in(date), 0, "{date}");
        }
    }

    #[test]
    fn asks_for_images_only_on_the_site_of_the_catalog() {
        let mut entry = entries()["ttyd"].clone();
        assert!(image_url(&entry, Shape::Cover).is_some());
        assert!(image_url(&entry, Shape::Icon).is_none());
        entry.grid = Some("https://recompstore.com/media/grid.jpg".into());
        let banner = image_url(&entry, Shape::Banner).unwrap();
        assert!(banner.path().ends_with("grid.jpg"));
        for address in [
            "http://recompstore.com/a.jpg",
            "https://recompstore.com.evil.com/a.jpg",
            "https://recompstore.com@evil.com/a.jpg",
            "https://recompstore.com:8443/a.jpg",
            "file:///C:/a.jpg",
            "/media/a.jpg",
            "",
        ] {
            entry.cover = Some(address.into());
            assert!(image_url(&entry, Shape::Cover).is_none(), "{address}");
        }
    }

    #[test]
    fn finds_the_program_only_where_a_game_could_be_opened() {
        let path = r"C:\Apps\RecompLauncher\recomplauncher.exe";
        assert_eq!(
            program_in(&format!("\"{path}\" \"%1\"")),
            Some(PathBuf::from(path))
        );
        for command in [
            "",
            path,
            "\"unfinished",
            r#""C:\Windows\System32\cmd.exe" /c "%1""#,
            r#""\\server\share\recomplauncher.exe" "%1""#,
            r#""recomplauncher.exe" "%1""#,
        ] {
            assert_eq!(program_in(command), None, "{command}");
        }
    }

    #[test]
    fn looks_beside_a_portable_launcher() {
        let folder = folder("portable");
        let program = folder.join(PROGRAM);
        assert!(folder_of(&program).unwrap().ends_with(FOLDER));
        fs::write(folder.join("portable.txt"), "").unwrap();
        assert_eq!(folder_of(&program), Some(folder.join(PORTABLE_FOLDER)));
        fs::remove_dir_all(&folder).unwrap();
    }

    #[test]
    fn refuses_ids_that_could_be_something_else() {
        for id in [
            "",
            "--quit",
            "-x",
            "_x",
            "../x",
            "a b",
            "a/b",
            "a.exe",
            "a\"b",
            "a%20b",
            "é",
            &"a".repeat(MAX_ID + 1),
        ] {
            assert!(!is_id(id), "{id}");
        }
        for id in ["ttydrecomp", "zelda64-recomp", "own-my_game", "2ship"] {
            assert!(is_id(id), "{id}");
        }
    }
}
