use std::path::{Component, Path, Prefix};
use std::process::Command;

use serde::Serialize;

const NEEDS_ADMIN: i32 = 740;
const STEAM_ACTIONS: [&str; 3] = ["run", "rungameid", "launch"];

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum LaunchError {
    NotSupported,
    ProgramNotFound,
    RomNotFound,
    NeedsAdmin,
    Failed,
}

#[derive(Debug, PartialEq)]
pub enum Program<'a> {
    Steam(&'a str),
    Executable(&'a Path),
}

pub fn is_steam_link(text: &str) -> bool {
    let Some((action, id)) = text
        .strip_prefix("steam://")
        .and_then(|rest| rest.split_once('/'))
    else {
        return false;
    };
    STEAM_ACTIONS.contains(&action)
        && !id.is_empty()
        && id.chars().all(|digit| digit.is_ascii_digit())
}

/// Only paths on a drive letter. Network paths could leak credentials to another machine.
pub fn is_local_path(path: &Path) -> bool {
    path.is_absolute()
        && matches!(
            path.components().next(),
            Some(Component::Prefix(prefix)) if matches!(prefix.kind(), Prefix::Disk(_))
        )
}

pub fn parse_program(text: &str) -> Result<Program<'_>, LaunchError> {
    if is_steam_link(text) {
        return Ok(Program::Steam(text));
    }
    let path = Path::new(text);
    let is_executable = path
        .extension()
        .is_some_and(|extension| extension.eq_ignore_ascii_case("exe"));
    if !is_local_path(path) || !is_executable {
        return Err(LaunchError::NotSupported);
    }
    if !path.is_file() {
        return Err(LaunchError::ProgramNotFound);
    }
    Ok(Program::Executable(path))
}

fn check_rom(rom: Option<&str>) -> Result<(), LaunchError> {
    match rom.map(Path::new) {
        None => Ok(()),
        Some(path) if !is_local_path(path) => Err(LaunchError::NotSupported),
        Some(path) if !path.exists() => Err(LaunchError::RomNotFound),
        Some(_) => Ok(()),
    }
}

/// Starts a game without a shell: the arguments reach the program exactly as given.
#[tauri::command]
pub fn launch_game(
    program: String,
    args: Vec<String>,
    rom: Option<String>,
) -> Result<(), LaunchError> {
    check_rom(rom.as_deref())?;
    match parse_program(&program)? {
        Program::Steam(link) => {
            tauri_plugin_opener::open_url(link, None::<&str>).map_err(|_| LaunchError::Failed)
        }
        Program::Executable(path) => {
            let mut command = Command::new(path);
            command.args(args);
            if let Some(folder) = path.parent() {
                command.current_dir(folder);
            }
            command
                .spawn()
                .map(|_| ())
                .map_err(|error| match error.raw_os_error() {
                    Some(NEEDS_ADMIN) => LaunchError::NeedsAdmin,
                    _ => LaunchError::Failed,
                })
        }
    }
}

#[cfg(all(test, windows))]
mod tests {
    use super::*;

    const REAL_EXE: &str = r"C:\Windows\System32\where.exe";

    #[test]
    fn accepts_steam_links_with_a_numeric_id() {
        for link in ["steam://run/400", "steam://rungameid/13262404129552826368"] {
            assert_eq!(parse_program(link), Ok(Program::Steam(link)));
        }
    }

    #[test]
    fn refuses_everything_that_is_not_steam_or_a_local_exe() {
        for text in [
            "",
            "steam://run/",
            "steam://run/400//-applaunch",
            "steam://install/400",
            "steam://openurl/https://example.com",
            "https://example.com/game.exe",
            "file:///C:/Windows/System32/where.exe",
            "game.exe",
            r"..\game.exe",
            r"\Windows\System32\where.exe",
            r"C:Windows\System32\where.exe",
            r"\\server\share\game.exe",
            r"\\?\C:\Windows\System32\where.exe",
            r"C:\Windows\System32\drivers\etc\hosts",
            r"C:\games\start.bat",
            r"C:\games\game.lnk",
            r"C:\games\game.exe /c calc",
        ] {
            assert_eq!(
                parse_program(text),
                Err(LaunchError::NotSupported),
                "{text}"
            );
        }
    }

    #[test]
    fn tells_a_missing_program_from_a_missing_rom() {
        let missing = r"C:\does-not-exist\game.exe";
        assert_eq!(
            launch_game(missing.into(), vec![], None),
            Err(LaunchError::ProgramNotFound)
        );
        assert_eq!(
            launch_game(REAL_EXE.into(), vec![], Some(r"C:\nothing.sfc".into())),
            Err(LaunchError::RomNotFound)
        );
        assert_eq!(
            launch_game(
                REAL_EXE.into(),
                vec![],
                Some(r"\\server\share\a.sfc".into())
            ),
            Err(LaunchError::NotSupported)
        );
    }

    #[test]
    fn starts_a_local_program() {
        assert_eq!(
            launch_game(
                REAL_EXE.into(),
                vec!["where.exe".into()],
                Some(r"C:\Windows".into())
            ),
            Ok(())
        );
    }
}
