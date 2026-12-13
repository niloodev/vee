//! Reads the local files of Steam: installed games and the images it keeps.

use std::fs;
use std::path::{Path, PathBuf};

use windows::core::{w, HSTRING};
use windows::Win32::Foundation::ERROR_SUCCESS;
use windows::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_SZ};

use crate::files::read_limited;
use crate::launcher::is_local_path;
use crate::shell::is_network_drive;

const MAX_MANIFEST: u64 = 1024 * 1024;
const MAX_IMAGE: u64 = 2 * 1024 * 1024;
const MAX_LIBRARIES: usize = 50;
const MAX_MANIFESTS: usize = 5000;
const MAX_CACHED: usize = 200;
const INSTALLED_FLAG: u32 = 4;
/// Steamworks Common Redistributables: shared files, not a game.
const NOT_A_GAME: [&str; 1] = ["228980"];
const COVERS: [&str; 2] = ["library_600x900.jpg", "library_capsule.jpg"];

#[derive(Debug, PartialEq)]
pub struct SteamGame {
    pub id: String,
    pub name: String,
}

#[derive(Default)]
pub struct SteamImages {
    pub icon: Option<Vec<u8>>,
    pub cover: Option<Vec<u8>>,
}

/// Lists every `"key" "value"` pair of a Valve text file, in order. The nesting is not needed here.
fn pairs(text: &str) -> Vec<(String, String)> {
    text.lines()
        .filter_map(|line| {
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
            let mut words = words.into_iter();
            Some((words.next()?, words.next()?))
        })
        .collect()
}

fn find<'a>(pairs: &'a [(String, String)], key: &str) -> Option<&'a str> {
    pairs
        .iter()
        .find(|(name, _)| name.eq_ignore_ascii_case(key))
        .map(|(_, value)| value.as_str())
}

fn is_app_id(text: &str) -> bool {
    !text.is_empty() && text.chars().all(|digit| digit.is_ascii_digit())
}

fn parse_manifest(text: &str) -> Option<SteamGame> {
    let pairs = pairs(text);
    let id = find(&pairs, "appid")?;
    let name = find(&pairs, "name")?.trim();
    let flags: u32 = find(&pairs, "StateFlags")?.parse().ok()?;
    let is_game = is_app_id(id) && !name.is_empty() && !NOT_A_GAME.contains(&id);
    (is_game && flags & INSTALLED_FLAG != 0).then(|| SteamGame {
        id: id.into(),
        name: name.into(),
    })
}

fn steam_folder() -> Option<PathBuf> {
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

fn read_text(path: &Path) -> Option<String> {
    String::from_utf8(read_limited(path, MAX_MANIFEST)?).ok()
}

fn games_in(library: &Path) -> Vec<SteamGame> {
    let Ok(entries) = fs::read_dir(library.join("steamapps")) else {
        return Vec::new();
    };
    entries
        .flatten()
        .filter(|entry| {
            let name = entry.file_name().to_string_lossy().to_lowercase();
            name.starts_with("appmanifest_") && name.ends_with(".acf")
        })
        .take(MAX_MANIFESTS)
        .filter_map(|entry| parse_manifest(&read_text(&entry.path())?))
        .collect()
}

/// Games installed in every Steam library. Empty without Steam.
pub fn installed_games() -> Vec<SteamGame> {
    let Some(folder) = steam_folder() else {
        return Vec::new();
    };
    let listed = read_text(&folder.join("steamapps").join("libraryfolders.vdf"));
    let mut libraries: Vec<PathBuf> = listed
        .map(|text| pairs(&text))
        .unwrap_or_default()
        .into_iter()
        .filter(|(key, _)| key == "path")
        .map(|(_, path)| PathBuf::from(path))
        .filter(|path| is_local_path(path) && !is_network_drive(path))
        .take(MAX_LIBRARIES)
        .collect();
    if libraries.is_empty() {
        libraries.push(folder);
    }
    libraries
        .iter()
        .flat_map(|library| games_in(library))
        .collect()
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
            parse_manifest(&text),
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
            assert_eq!(parse_manifest(&text), None, "{text}");
        }
    }

    #[test]
    fn reads_the_paths_of_the_libraries() {
        let text = "\"0\"\n{\n\t\"path\"\t\t\"G:\\\\SteamLibrary\"\n\t\"label\"\t\t\"\"\n}";
        assert_eq!(find(&pairs(text), "path"), Some(r"G:\SteamLibrary"));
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
    fn refuses_ids_that_are_not_numbers() {
        for id in ["", "../../config", "12a", "-1", "1/2"] {
            assert!(!is_app_id(id), "{id}");
        }
        assert!(is_app_id("504230"));
    }
}
