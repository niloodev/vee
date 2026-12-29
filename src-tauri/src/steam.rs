//! Reads the local files of Steam: accounts, time played, installed games and the images it keeps.

use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use windows::core::{w, HSTRING};
use windows::Win32::Foundation::ERROR_SUCCESS;
use windows::Win32::System::Registry::{
    RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_DWORD, RRF_RT_REG_SZ,
};

use crate::files::read_limited;
use crate::launcher::is_local_path;
use crate::remote::Trouble;
use crate::shell::is_network_drive;

const MAX_MANIFEST: u64 = 1024 * 1024;
const MAX_CONFIG: u64 = 20 * 1024 * 1024;
const MAX_IMAGE: u64 = 2 * 1024 * 1024;
const MAX_LIBRARIES: usize = 50;
const MAX_MANIFESTS: usize = 5000;
const MAX_CACHED: usize = 200;
const MAX_APP_ID: usize = 10;
const MAX_DEPTH: usize = 64;
/// Public ids of people start here: what comes after is the number of the account.
const FIRST_ACCOUNT: u64 = 76_561_197_960_265_728;
const INSTALLED_FLAG: u32 = 4;
/// Steamworks Common Redistributables: shared files, not a game.
const NOT_A_GAME: [&str; 1] = ["228980"];
const COVERS: [&str; 2] = ["library_600x900.jpg", "library_capsule.jpg"];

#[derive(Debug, PartialEq)]
pub struct SteamGame {
    pub id: String,
    pub name: String,
}

/// An account that was used on this computer.
#[derive(Clone, Debug, PartialEq, Serialize)]
pub struct SteamAccount {
    id: String,
    name: String,
}

#[derive(Debug, Default, PartialEq)]
struct Played {
    minutes: u64,
    last: u64,
}

/// What this computer knows about a game of an account.
#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalGame {
    id: String,
    /// Empty when the game is not installed.
    name: String,
    minutes: u64,
    /// Seconds since 1970, or zero.
    last_played: u64,
    /// Nothing when the disk is away or its file could not be read: not the same as being uninstalled.
    is_installed: Option<bool>,
}

/// A folder of games, with the ids Steam lists in it even when its disk is away.
#[derive(Debug, PartialEq)]
struct Library {
    path: PathBuf,
    apps: Vec<String>,
}

#[derive(Default)]
struct Found {
    games: Vec<SteamGame>,
    unsure: Vec<String>,
}

#[derive(Default)]
pub struct SteamImages {
    pub icon: Option<Vec<u8>>,
    pub cover: Option<Vec<u8>>,
}

fn words(line: &str) -> Vec<String> {
    let mut words = Vec::new();
    let mut current: Option<String> = None;
    let mut chars = line.chars();
    while let Some(char) = chars.next() {
        match (char, current.as_mut()) {
            ('"', None) => current = Some(String::new()),
            ('"', Some(_)) => words.extend(current.take()),
            ('\\', Some(word)) => word.extend(chars.next()),
            (other, Some(word)) => word.push(other),
            _ => {}
        }
    }
    words
}

/// Lists every `"key" "value"` pair of a Valve text file, in order, without the nesting.
fn pairs(text: &str) -> Vec<(String, String)> {
    text.lines()
        .filter_map(|line| {
            let mut words = words(line).into_iter();
            Some((words.next()?, words.next()?))
        })
        .collect()
}

/// Goes through every pair of a Valve text file, with the names of the sections around it. Stops at one deeper than Steam writes.
fn walk(text: &str, mut visit: impl FnMut(&[String], &str, &str)) {
    let mut path: Vec<String> = Vec::new();
    let mut section = String::new();
    for line in text.lines() {
        match line.trim() {
            "{" if path.len() >= MAX_DEPTH => return,
            "{" => path.push(std::mem::take(&mut section)),
            "}" => {
                path.pop();
            }
            line => match words(line).as_slice() {
                [name] => section.clone_from(name),
                [key, value, ..] => visit(&path, key, value),
                [] => {}
            },
        }
    }
}

fn find<'a>(pairs: &'a [(String, String)], key: &str) -> Option<&'a str> {
    pairs
        .iter()
        .find(|(name, _)| name.eq_ignore_ascii_case(key))
        .map(|(_, value)| value.as_str())
}

pub fn is_app_id(text: &str) -> bool {
    (1..=MAX_APP_ID).contains(&text.len()) && text.chars().all(|digit| digit.is_ascii_digit())
}

/// Nothing when the file is cut in the middle, and nothing inside when it is not an installed game.
fn parse_manifest(text: &str) -> Option<Option<SteamGame>> {
    let pairs = pairs(text);
    let id = find(&pairs, "appid")?;
    let name = find(&pairs, "name")?.trim();
    let flags: u32 = find(&pairs, "StateFlags")?.parse().ok()?;
    let is_game = is_app_id(id) && !name.is_empty() && !NOT_A_GAME.contains(&id);
    let is_installed = is_game && flags & INSTALLED_FLAG != 0;
    Some(is_installed.then(|| SteamGame {
        id: id.into(),
        name: name.into(),
    }))
}

fn parse_libraries(text: &str) -> Vec<Library> {
    let mut found: Vec<(String, Library)> = Vec::new();
    walk(text, |path, key, value| match path {
        [_, index] if key == "path" => {
            let library = Library {
                path: value.into(),
                apps: Vec::new(),
            };
            found.push((index.clone(), library));
        }
        [_, index, section] if section == "apps" && is_app_id(key) => {
            if let Some((_, library)) = found.last_mut().filter(|(last, _)| last == index) {
                library.apps.push(key.into());
            }
        }
        _ => {}
    });
    found
        .into_iter()
        .map(|(_, library)| library)
        .take(MAX_LIBRARIES)
        .collect()
}

/// The number Steam names the folder of an account with, from its public id.
pub fn account_number(id: &str) -> Option<u32> {
    let is_plain = id.len() == 17 && id.chars().all(|digit| digit.is_ascii_digit());
    let number = is_plain.then(|| id.parse::<u64>().ok())??;
    u32::try_from(number.checked_sub(FIRST_ACCOUNT)?)
        .ok()
        .filter(|number| *number > 0)
}

fn parse_accounts(text: &str) -> Vec<(SteamAccount, u64)> {
    let mut accounts: Vec<(SteamAccount, u64)> = Vec::new();
    walk(text, |path, key, value| {
        let [_, id] = path else { return };
        if account_number(id).is_none() {
            return;
        }
        if accounts.last().is_none_or(|(account, _)| account.id != *id) {
            let account = SteamAccount {
                id: id.clone(),
                name: String::new(),
            };
            accounts.push((account, 0));
        }
        let Some((account, used)) = accounts.last_mut() else {
            return;
        };
        if key.eq_ignore_ascii_case("PersonaName") {
            account.name = value.trim().into();
        } else if key.eq_ignore_ascii_case("Timestamp") {
            *used = value.parse().unwrap_or_default();
        }
    });
    accounts
}

fn parse_played(text: &str) -> HashMap<String, Played> {
    let mut games: HashMap<String, Played> = HashMap::new();
    walk(text, |path, key, value| {
        let [.., section, id] = path else { return };
        if !section.eq_ignore_ascii_case("apps") || !is_app_id(id) {
            return;
        }
        let number = value.parse().unwrap_or_default();
        if key.eq_ignore_ascii_case("Playtime") {
            games.entry(id.clone()).or_default().minutes = number;
        } else if key.eq_ignore_ascii_case("LastPlayed") {
            games.entry(id.clone()).or_default().last = number;
        }
    });
    games
}

/// The account of the program that is open now, or zero.
fn active_account() -> u32 {
    let mut value = 0u32;
    let mut size = size_of_val(&value) as u32;
    let status = unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            w!(r"Software\Valve\Steam\ActiveProcess"),
            w!("ActiveUser"),
            RRF_RT_REG_DWORD,
            None,
            Some(&mut value as *mut u32 as _),
            Some(&mut size),
        )
    };
    if status == ERROR_SUCCESS {
        value
    } else {
        0
    }
}

fn config_of(folder: &Path, account: &str) -> Option<PathBuf> {
    let number = account_number(account)?.to_string();
    Some(
        folder
            .join("userdata")
            .join(number)
            .join("config")
            .join("localconfig.vdf"),
    )
}

/// The accounts used on this computer, starting with the one in use or the last one used.
fn accounts() -> Vec<SteamAccount> {
    let Some(folder) = steam_folder() else {
        return Vec::new();
    };
    let Some(text) = read_text(&folder.join("config").join("loginusers.vdf"), MAX_CONFIG) else {
        return Vec::new();
    };
    let active = active_account();
    let mut found = parse_accounts(&text);
    found.retain(|(account, _)| config_of(&folder, &account.id).is_some_and(|path| path.is_file()));
    found.sort_by_key(|(account, used)| {
        let is_active = account_number(&account.id) == Some(active);
        std::cmp::Reverse((is_active, *used))
    });
    found.into_iter().map(|(account, _)| account).collect()
}

/// The name an account goes by, when it was used on this computer.
pub fn name_of(account: &str) -> Option<String> {
    accounts()
        .into_iter()
        .find(|known| known.id == account)
        .map(|known| known.name)
        .filter(|name| !name.is_empty())
}

pub fn is_here() -> bool {
    steam_folder().is_some()
}

fn merge(found: Found, mut played: HashMap<String, Played>) -> Vec<LocalGame> {
    let mut games: HashMap<String, LocalGame> = HashMap::new();
    let mut add = |id: String, name: String, is_installed: Option<bool>| {
        let Played { minutes, last } = played.remove(&id).unwrap_or_default();
        games.entry(id.clone()).or_insert(LocalGame {
            id,
            name,
            minutes,
            last_played: last,
            is_installed,
        });
    };
    for game in found.games {
        add(game.id, game.name, Some(true));
    }
    for id in found.unsure {
        add(id, String::new(), None);
    }
    let mut games: Vec<LocalGame> = games.into_values().collect();
    games.extend(
        played
            .into_iter()
            .map(|(id, Played { minutes, last })| LocalGame {
                id,
                name: String::new(),
                minutes,
                last_played: last,
                is_installed: Some(false),
            }),
    );
    games
}

#[tauri::command(async)]
pub fn steam_accounts() -> Vec<SteamAccount> {
    accounts()
}

/// Time played and installed games, as this computer knows them. Nothing without Steam.
#[tauri::command(async)]
pub fn steam_local_games(account: String) -> Result<Option<Vec<LocalGame>>, Trouble> {
    let Some(folder) = steam_folder() else {
        return Ok(None);
    };
    let config = config_of(&folder, &account).ok_or(Trouble::Missing)?;
    let found = look(&libraries(&folder).ok_or(Trouble::Offline)?);
    // An account that was never here has no hours, but the games installed by others are still here.
    let played = read_text(&config, MAX_CONFIG).map(|text| parse_played(&text));
    Ok(Some(merge(found, played.unwrap_or_default())))
}

/// Changes whenever Steam writes the time played or installs something.
#[tauri::command(async)]
pub fn steam_stamp(account: String) -> String {
    let Some(folder) = steam_folder() else {
        return String::new();
    };
    config_of(&folder, &account)
        .into_iter()
        .chain(
            libraries(&folder)
                .unwrap_or_default()
                .into_iter()
                .map(|library| library.path.join("steamapps")),
        )
        .map(|path| {
            let written = fs::metadata(path).and_then(|file| file.modified()).ok();
            let since = written.and_then(|time| time.duration_since(std::time::UNIX_EPOCH).ok());
            since.unwrap_or_default().as_millis().to_string()
        })
        .collect::<Vec<_>>()
        .join("-")
}

pub fn steam_folder() -> Option<PathBuf> {
    let mut buffer = [0u16; 1024];
    let mut size = size_of_val(&buffer) as u32;
    let status = unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            w!(r"Software\Valve\Steam"),
            w!("SteamPath"),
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
    let path = PathBuf::from(HSTRING::from_wide(&buffer[..end]).to_os_string());
    is_local_path(&path).then_some(path)
}

fn read_text(path: &Path, limit: u64) -> Option<String> {
    Some(String::from_utf8_lossy(&read_limited(path, limit)?).into_owned())
}

/// The id of a game in the name of the file that describes it.
fn id_in(name: &str) -> Option<String> {
    let id = name
        .to_lowercase()
        .strip_prefix("appmanifest_")?
        .strip_suffix(".acf")?
        .to_string();
    is_app_id(&id).then_some(id)
}

fn look(libraries: &[Library]) -> Found {
    let mut found = Found::default();
    for Library { path, apps } in libraries {
        let is_safe = is_local_path(path) && !is_network_drive(path);
        let entries = is_safe.then(|| fs::read_dir(path.join("steamapps")).ok());
        let Some(entries) = entries.flatten() else {
            found.unsure.extend(apps.iter().cloned());
            continue;
        };
        let manifests = entries.flatten().filter_map(|entry| {
            let id = id_in(&entry.file_name().to_string_lossy())?;
            Some((id, entry.path()))
        });
        for (id, manifest) in manifests.take(MAX_MANIFESTS) {
            match read_text(&manifest, MAX_MANIFEST).and_then(|text| parse_manifest(&text)) {
                Some(game) => found.games.extend(game),
                None => found.unsure.push(id),
            }
        }
    }
    found
}

/// Every folder of games. Nothing when Steam is writing the list and it cannot be read now.
fn libraries(folder: &Path) -> Option<Vec<Library>> {
    let list = folder.join("steamapps").join("libraryfolders.vdf");
    if !list.exists() {
        return Some(vec![Library {
            path: folder.into(),
            apps: Vec::new(),
        }]);
    }
    let libraries = parse_libraries(&read_text(&list, MAX_MANIFEST)?);
    (!libraries.is_empty()).then_some(libraries)
}

/// Games installed in every Steam library. Empty without Steam.
pub fn installed_games() -> Vec<SteamGame> {
    let Some(folder) = steam_folder() else {
        return Vec::new();
    };
    look(&libraries(&folder).unwrap_or_default()).games
}

fn is_icon(name: &str) -> bool {
    name.strip_suffix(".jpg")
        .is_some_and(|hash| hash.len() == 40 && hash.chars().all(|c| c.is_ascii_hexdigit()))
}

fn images_in(folder: &Path) -> SteamImages {
    let entries = |path: &Path| {
        fs::read_dir(path)
            .map(|entries| {
                entries
                    .flatten()
                    .take(MAX_CACHED)
                    .map(|entry| entry.path())
                    .collect()
            })
            .unwrap_or_else(|_| Vec::<PathBuf>::new())
    };
    let name_of = |path: &Path| {
        path.file_name()
            .map(|name| name.to_string_lossy().to_lowercase())
            .unwrap_or_default()
    };
    let top = entries(folder);
    let nested = top
        .iter()
        .filter(|path| path.is_dir())
        .flat_map(|path| entries(path));
    let files: Vec<PathBuf> = top.iter().cloned().chain(nested).collect();
    SteamImages {
        icon: top
            .iter()
            .find(|path| is_icon(&name_of(path)))
            .and_then(|path| read_limited(path, MAX_IMAGE)),
        cover: COVERS
            .iter()
            .find_map(|cover| files.iter().find(|path| name_of(path) == *cover))
            .and_then(|path| read_limited(path, MAX_IMAGE)),
    }
}

/// Icon and cover that Steam already downloaded for a game.
pub fn images_of(id: &str) -> SteamImages {
    match steam_folder() {
        Some(folder) if is_app_id(id) => {
            images_in(&folder.join("appcache").join("librarycache").join(id))
        }
        _ => SteamImages::default(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn manifest(id: &str, name: &str, flags: &str) -> String {
        format!(
            "\"AppState\"\n{{\n\t\"appid\"\t\t\"{id}\"\n\t\"name\"\t\t\"{name}\"\n\t\"StateFlags\"\t\t\"{flags}\"\n}}\n"
        )
    }

    #[test]
    fn reads_an_installed_game() {
        let text = manifest("504230", r#"The \"Best\" Game"#, "4");
        assert_eq!(
            parse_manifest(&text).flatten(),
            Some(SteamGame {
                id: "504230".into(),
                name: r#"The "Best" Game"#.into()
            })
        );
    }

    #[test]
    fn skips_what_is_not_an_installed_game() {
        for text in [
            manifest("504230", "Downloading", "1026"),
            manifest("228980", "Steamworks Common Redistributables", "4"),
            manifest("../x", "Bad id", "4"),
            manifest("1", " ", "4"),
            String::new(),
            "\"appid\" \"unfinished".into(),
        ] {
            assert_eq!(parse_manifest(&text).flatten(), None, "{text}");
        }
    }

    #[test]
    fn reads_the_libraries_and_what_is_in_each() {
        let text = r#"
"libraryfolders"
{
	"0"
	{
		"path"		"C:\\Steam"
		"apps"
		{
		}
	}
	"1"
	{
		"path"		"G:\\SteamLibrary"
		"label"		""
		"apps"
		{
			"504230"		"70128230105"
			"../x"		"1"
		}
	}
}
"#;
        let library = |path: &str, apps: &[&str]| Library {
            path: path.into(),
            apps: apps.iter().map(|id| id.to_string()).collect(),
        };
        assert_eq!(
            parse_libraries(text),
            [
                library(r"C:\Steam", &[]),
                library(r"G:\SteamLibrary", &["504230"])
            ]
        );
    }

    #[test]
    fn does_not_call_uninstalled_what_it_could_not_read() {
        let folder = std::env::temp_dir().join(format!("vee-library-{}", std::process::id()));
        let apps = folder.join("steamapps");
        fs::create_dir_all(&apps).unwrap();
        let whole = "\"appid\" \"1\"\n\"name\" \"One\"\n\"StateFlags\" \"4\"";
        fs::write(apps.join("appmanifest_1.acf"), whole).unwrap();
        fs::write(apps.join("appmanifest_2.acf"), "\"appid\" \"2\"").unwrap();
        fs::write(apps.join("appmanifest_x.acf"), "").unwrap();
        let library = |path: PathBuf, id: &str| Library {
            path,
            apps: vec![id.into()],
        };

        let found = look(&[
            library(folder.clone(), "3"),
            library(folder.join("unplugged"), "4"),
        ]);
        fs::remove_dir_all(&folder).unwrap();

        assert_eq!(found.games.len(), 1);
        assert_eq!(found.unsure, ["2", "4"]);
        let state = |id: &str| {
            let games = merge(
                Found {
                    games: Vec::new(),
                    unsure: found.unsure.clone(),
                },
                HashMap::from([("3".to_string(), Played::default())]),
            );
            games.into_iter().find(|game| game.id == id).unwrap()
        };
        assert_eq!(state("4").is_installed, None);
        assert_eq!(state("3").is_installed, Some(false));
    }

    #[test]
    fn reads_the_time_played_of_each_game() {
        let text = r#"
"UserLocalConfigStore"
{
	"Software"
	{
		"Valve"
		{
			"Steam"
			{
				"apps"
				{
					"504230"
					{
						"LastPlayed"		"1700000000"
						"Playtime"		"90"
						"cloud"
						{
							"Playtime"		"7"
						}
					}
					"../x"
					{
						"Playtime"		"1"
					}
				}
			}
		}
	}
	"Playtime"		"5"
}
"#;
        let games = parse_played(text);
        assert_eq!(games.len(), 1);
        assert_eq!(
            games["504230"],
            Played {
                minutes: 90,
                last: 1_700_000_000
            }
        );
    }

    #[test]
    fn reads_the_accounts_and_skips_bad_ids() {
        let text = r#"
"users"
{
	"76561197960265729"
	{
		"AccountName"		"secret"
		"PersonaName"		"Ana"
		"Timestamp"		"20"
	}
	"..\\..\\x"
	{
		"PersonaName"		"Bad"
	}
	"76561197960265730"
	{
		"PersonaName"		"Bia"
	}
}
"#;
        let accounts = parse_accounts(text);
        let names: Vec<_> = accounts
            .iter()
            .map(|(account, used)| (account.name.as_str(), *used))
            .collect();
        assert_eq!(names, [("Ana", 20), ("Bia", 0)]);
    }

    #[test]
    fn turns_a_public_id_into_the_number_of_the_folder() {
        assert_eq!(account_number("76561197960265729"), Some(1));
        for id in [
            "76561197960265728",
            "1",
            "",
            "7656119796026572x",
            "99999999999999999",
        ] {
            assert_eq!(account_number(id), None, "{id}");
        }
    }

    #[test]
    fn joins_what_is_installed_with_what_was_played() {
        let installed = vec![SteamGame {
            id: "1".into(),
            name: "One".into(),
        }];
        let played = HashMap::from([
            (
                "1".to_string(),
                Played {
                    minutes: 5,
                    last: 9,
                },
            ),
            (
                "2".to_string(),
                Played {
                    minutes: 7,
                    last: 0,
                },
            ),
        ]);
        let found = Found {
            games: installed,
            unsure: Vec::new(),
        };
        let games = merge(found, played);
        assert_eq!(games.len(), 2);
        assert!(
            games[0].is_installed == Some(true)
                && games[0].minutes == 5
                && games[0].last_played == 9
        );
        assert!(
            games[1].is_installed == Some(false)
                && games[1].name.is_empty()
                && games[1].minutes == 7
        );
    }

    #[test]
    fn finds_images_in_both_layouts_of_the_cache() {
        let folder = std::env::temp_dir().join(format!("vee-steam-{}", std::process::id()));
        let nested = folder.join("037b0dabbfc6909a0c09c7d75801be8eea3ae4a9");
        fs::create_dir_all(&nested).unwrap();
        let icon = format!("{}.jpg", "a".repeat(40));
        fs::write(folder.join(icon), b"icon").unwrap();
        fs::write(nested.join("library_capsule.jpg"), b"new").unwrap();

        let images = images_in(&folder);
        assert_eq!(images.icon.as_deref(), Some(&b"icon"[..]));
        assert_eq!(images.cover.as_deref(), Some(&b"new"[..]));

        fs::write(folder.join("library_600x900.jpg"), b"old").unwrap();
        assert_eq!(images_in(&folder).cover.as_deref(), Some(&b"old"[..]));
        fs::remove_dir_all(&folder).unwrap();
        assert!(images_in(&folder).cover.is_none());
    }

    #[test]
    fn stops_at_a_file_deeper_than_steam_writes() {
        let deep = |depth| format!("{}\"key\" \"value\"", "{\n".repeat(depth));
        let count = |text: String| {
            let mut pairs = 0;
            walk(&text, |_, _, _| pairs += 1);
            pairs
        };
        assert_eq!(count(deep(MAX_DEPTH)), 1);
        assert_eq!(count(deep(MAX_DEPTH + 1)), 0);
    }

    #[test]
    fn refuses_ids_that_are_not_numbers() {
        for id in ["", "../../config", "12a", "-1", "1/2"] {
            assert!(!is_app_id(id), "{id}");
        }
        for id in ["12345678901", "1".repeat(1_000).as_str()] {
            assert!(!is_app_id(id));
        }
        assert!(is_app_id("504230"));
    }
}
