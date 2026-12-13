//! Programs already on this computer: the picker, the list to choose from, and their images.

use std::collections::HashSet;
use std::fs;
use std::path::{Path, PathBuf};

use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use tauri::WebviewWindow;
use windows::Win32::Foundation::HWND;
use windows::Win32::UI::Shell::{
    FOLDERID_CommonPrograms, FOLDERID_Desktop, FOLDERID_Programs, FOLDERID_PublicDesktop,
    FOLDERID_Windows,
};

use crate::files::read_limited;
use crate::launcher::{is_local_path, is_steam_link, parse_program, Program};
use crate::shell::{self, Com, Pixels};
use crate::steam;

const MAX_DEPTH: usize = 4;
const MAX_SHORTCUTS: usize = 1000;
const MAX_URL_FILE: u64 = 64 * 1024;
/// Shortcuts that come with a program but do not open it, like "Uninstall Celeste" and "Celeste Manual".
const REMOVERS: [&str; 4] = ["uninstall", "uninstaller", "desinstalar", "remover"];
const DOCUMENTS: [&str; 5] = ["manual", "readme", "website", "help", "documentation"];

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Target {
    program: String,
    args: String,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Source {
    Steam,
    Shortcut,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct InstalledGame {
    name: String,
    source: Source,
    #[serde(flatten)]
    target: Target,
}

#[derive(Default, Serialize)]
pub struct ProgramImages {
    icon: Option<String>,
    cover: Option<String>,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum PickError {
    NotSupported,
    PickerNotOpened,
}

fn has_extension(path: &Path, extension: &str) -> bool {
    path.extension()
        .is_some_and(|found| found.eq_ignore_ascii_case(extension))
}

fn parse_url_file(text: &str) -> Option<String> {
    text.lines()
        .find_map(|line| line.trim().strip_prefix("URL="))
        .map(str::trim)
        .filter(|link| is_steam_link(link))
        .map(String::from)
}

/// What a program or shortcut points to, before any check of the destination.
fn read_target(path: &Path) -> Option<Target> {
    if !is_local_path(path) {
        return None;
    }
    Some(if has_extension(path, "lnk") {
        let link = shell::read_link(path).ok()?;
        Target {
            program: link.target,
            args: link.args.trim().into(),
        }
    } else if has_extension(path, "url") {
        let content = read_limited(path, MAX_URL_FILE)?;
        Target {
            program: parse_url_file(&String::from_utf8_lossy(&content))?,
            args: String::new(),
        }
    } else {
        Target {
            program: path.to_string_lossy().into(),
            args: String::new(),
        }
    })
}

/// The target of a program or shortcut, when it is something Vee can launch.
fn target_of(path: &Path) -> Option<Target> {
    read_target(path).filter(|target| parse_program(&target.program).is_ok())
}

fn shortcuts_in(folder: &Path, depth: usize, found: &mut Vec<PathBuf>) {
    let Ok(entries) = fs::read_dir(folder) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if found.len() >= MAX_SHORTCUTS {
            return;
        }
        if entry.file_type().is_ok_and(|kind| kind.is_dir()) {
            if depth < MAX_DEPTH {
                shortcuts_in(&path, depth + 1, found);
            }
        } else if has_extension(&path, "lnk") || has_extension(&path, "url") {
            found.push(path);
        }
    }
}

fn is_worth_listing(name: &str, target: &Target, windows: Option<&Path>) -> bool {
    let name = name.to_lowercase();
    let program = target.program.to_lowercase();
    let is_system = windows.is_some_and(|folder| {
        program.starts_with(&format!("{}\\", folder.to_string_lossy().to_lowercase()))
    });
    let file = program.rsplit('\\').next().unwrap_or_default();
    let mut words = name
        .split(|char: char| !char.is_alphanumeric())
        .filter(|word| !word.is_empty());
    let first = words.next().unwrap_or_default();
    let last = words.next_back().unwrap_or(first);
    let is_remover =
        [first, last].iter().any(|word| REMOVERS.contains(word)) || file.starts_with("unins");
    !is_system && !is_remover && !DOCUMENTS.contains(&last)
}

/// Puts the Steam games first and drops what would open the same thing twice.
fn merge(steam: Vec<InstalledGame>, shortcuts: Vec<InstalledGame>) -> Vec<InstalledGame> {
    let key = |game: &InstalledGame| {
        let program = game.target.program.to_lowercase();
        let id = is_steam_link(&program).then(|| program.rsplit('/').next().map(String::from));
        (id.flatten().unwrap_or(program), game.target.args.clone())
    };
    let sorted = |mut games: Vec<InstalledGame>| {
        games.sort_by_key(|game| game.name.to_lowercase());
        games
    };
    let mut seen = HashSet::new();
    sorted(steam)
        .into_iter()
        .chain(sorted(shortcuts))
        .filter(|game| seen.insert(key(game)))
        .collect()
}

fn list_shortcuts() -> Vec<InstalledGame> {
    let _com = Com::start();
    let windows = shell::known_folder(&FOLDERID_Windows);
    let mut paths = Vec::new();
    for id in [
        &FOLDERID_Programs,
        &FOLDERID_CommonPrograms,
        &FOLDERID_Desktop,
        &FOLDERID_PublicDesktop,
    ] {
        if let Some(folder) = shell::known_folder(id)
            .filter(|folder| is_local_path(folder) && !shell::is_network_drive(folder))
        {
            shortcuts_in(&folder, 0, &mut paths);
        }
    }
    paths
        .iter()
        .filter_map(|path| {
            let name = path.file_stem()?.to_string_lossy().into_owned();
            let target = read_target(path)?;
            if shell::is_network_drive(Path::new(&target.program)) {
                return None;
            }
            parse_program(&target.program).ok()?;
            is_worth_listing(&name, &target, windows.as_deref()).then_some(InstalledGame {
                name,
                source: Source::Shortcut,
                target,
            })
        })
        .collect()
}

fn to_png(pixels: &Pixels) -> Option<Vec<u8>> {
    let mut content = Vec::new();
    let mut encoder = png::Encoder::new(&mut content, pixels.width as u32, pixels.height as u32);
    encoder.set_color(png::ColorType::Rgba);
    encoder.set_depth(png::BitDepth::Eight);
    let mut writer = encoder.write_header().ok()?;
    writer.write_image_data(&pixels.data).ok()?;
    writer.finish().ok()?;
    Some(content)
}

fn data_url(kind: &str, content: &[u8]) -> String {
    format!("data:image/{kind};base64,{}", STANDARD.encode(content))
}

/// Games of Steam and programs with a shortcut in the Start menu or on the desktop.
#[tauri::command(async)]
pub fn list_installed_games() -> Vec<InstalledGame> {
    let steam = steam::installed_games()
        .into_iter()
        .map(|game| InstalledGame {
            name: game.name,
            source: Source::Steam,
            target: Target {
                program: format!("steam://rungameid/{}", game.id),
                args: String::new(),
            },
        })
        .collect();
    merge(steam, list_shortcuts())
}

/// Icon and cover this computer already has for a program. Never goes online.
#[tauri::command(async)]
pub fn read_program_images(program: String) -> ProgramImages {
    match parse_program(&program) {
        Ok(Program::Steam(link)) => {
            let images = steam::images_of(link.rsplit('/').next().unwrap_or_default());
            let encode = |content: Option<Vec<u8>>| content.map(|image| data_url("jpeg", &image));
            ProgramImages {
                icon: encode(images.icon),
                cover: encode(images.cover),
            }
        }
        Ok(Program::Executable(path)) => ProgramImages {
            icon: shell::read_icon(path)
                .and_then(|pixels| to_png(&pixels))
                .map(|image| data_url("png", &image)),
            cover: None,
        },
        Err(_) => ProgramImages::default(),
    }
}

/// Asks for a program. A shortcut gives its target and arguments.
#[tauri::command(async)]
pub fn pick_program(window: WebviewWindow) -> Result<Option<Target>, PickError> {
    let owner = window.hwnd().map_err(|_| PickError::PickerNotOpened)?;
    let _com = Com::start();
    match shell::pick_program(HWND(owner.0)) {
        Ok(None) => Ok(None),
        Ok(Some(path)) => target_of(&path).map(Some).ok_or(PickError::NotSupported),
        Err(error) => {
            log::error!("program picker: {error}");
            Err(PickError::PickerNotOpened)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const REAL_EXE: &str = r"C:\Windows\System32\where.exe";

    fn game(name: &str, source: Source, program: &str, args: &str) -> InstalledGame {
        InstalledGame {
            name: name.into(),
            source,
            target: Target {
                program: program.into(),
                args: args.into(),
            },
        }
    }

    #[test]
    fn takes_only_steam_links_from_url_files() {
        let file = |link: &str| format!("[InternetShortcut]\r\nIconIndex=0\r\nURL={link}\r\n");
        assert_eq!(
            parse_url_file(&file("steam://rungameid/504230")).as_deref(),
            Some("steam://rungameid/504230")
        );
        for link in [
            "https://example.com",
            "steam://install/1",
            "file:///C:/a.exe",
        ] {
            assert_eq!(parse_url_file(&file(link)), None, "{link}");
        }
    }

    #[test]
    fn reads_a_real_shortcut_with_its_arguments() {
        use windows::core::{Interface, HSTRING};
        use windows::Win32::System::Com::{CoCreateInstance, IPersistFile, CLSCTX_INPROC_SERVER};
        use windows::Win32::UI::Shell::{IShellLinkW, ShellLink};

        let _com = Com::start();
        let path = std::env::temp_dir().join(format!("vee-{}.lnk", std::process::id()));
        let save = |target: &str| unsafe {
            let link: IShellLinkW =
                CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER).unwrap();
            link.SetPath(&HSTRING::from(target)).unwrap();
            link.SetArguments(&HSTRING::from(r#"-a "b c""#)).unwrap();
            link.cast::<IPersistFile>()
                .unwrap()
                .Save(&HSTRING::from(path.as_path()), true)
                .unwrap();
        };

        save(REAL_EXE);
        assert_eq!(
            target_of(&path),
            Some(Target {
                program: REAL_EXE.into(),
                args: r#"-a "b c""#.into()
            })
        );
        save(r"C:\Windows\System32\drivers\etc\hosts");
        assert_eq!(target_of(&path), None);
        fs::remove_file(&path).unwrap();
    }

    #[test]
    fn refuses_files_outside_this_computer() {
        for path in [
            r"\\server\share\game.lnk",
            r"\\server\share\game.exe",
            "game.url",
        ] {
            assert_eq!(target_of(Path::new(path)), None, "{path}");
        }
    }

    #[test]
    fn leaves_out_uninstallers_and_windows_tools() {
        let windows = Some(Path::new(r"C:\Windows"));
        let listed = |name: &str, program: &str| {
            let target = Target {
                program: program.into(),
                args: String::new(),
            };
            is_worth_listing(name, &target, windows)
        };
        assert!(listed("Celeste", r"D:\Games\Celeste.exe"));
        assert!(listed("Windowed", r"C:\WindowsGames\a.exe"));
        assert!(listed("Manual Samuel", r"D:\Games\samuel.exe"));
        assert!(listed("Help Will Come Tomorrow", r"D:\Games\hwct.exe"));
        assert!(!listed("Celeste Manual", r"D:\Games\pdf.exe"));
        assert!(!listed("Celeste (Uninstall)", r"D:\Games\remove.exe"));
        assert!(!listed("Uninstall Celeste", r"D:\Games\remove.exe"));
        assert!(!listed("Celeste", r"D:\Games\unins000.exe"));
        assert!(!listed("Notepad", r"C:\windows\System32\notepad.exe"));
    }

    #[test]
    fn lists_each_game_once_with_steam_first() {
        let names: Vec<String> = merge(
            vec![
                game("Portal", Source::Steam, "steam://rungameid/400", ""),
                game("Celeste", Source::Steam, "steam://rungameid/504230", ""),
            ],
            vec![
                game("Zelda", Source::Shortcut, r"D:\z.exe", ""),
                game("Portal", Source::Shortcut, "steam://run/400", ""),
                game("Zelda copy", Source::Shortcut, r"d:\Z.exe", ""),
                game("Zelda windowed", Source::Shortcut, r"D:\z.exe", "-w"),
            ],
        )
        .into_iter()
        .map(|game| game.name)
        .collect();
        assert_eq!(names, ["Celeste", "Portal", "Zelda", "Zelda windowed"]);
    }

    #[test]
    fn gives_the_icon_of_a_program_as_png_and_nothing_for_the_rest() {
        let images = read_program_images(r"C:\Windows\explorer.exe".into());
        assert!(images
            .icon
            .is_some_and(|icon| icon.starts_with("data:image/png;base64,iVBOR")));
        assert!(read_program_images(r"\\server\a.exe".into()).icon.is_none());
    }
}
