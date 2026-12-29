use std::path::{Component, Path, Prefix};
use std::process::Command;

use serde::Serialize;
use tauri::AppHandle;

use crate::shortcuts::button_of;
use crate::steam::steam_folder;
use crate::taskbar::{next_turn, Follower, Opener};

const NEEDS_ADMIN: i32 = 740;
const STEAM_ACTIONS: [&str; 3] = ["run", "rungameid", "launch"];

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum LaunchError {
    NotSupported,
    ProgramNotFound,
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
    if is_vee(path) {
        return Err(LaunchError::NotSupported);
    }
    Ok(Program::Executable(path))
}

/// A shortcut of Vee as the launcher of its own game would open itself forever.
fn is_vee(path: &Path) -> bool {
    std::env::current_exe().is_ok_and(|vee| {
        let has_same_name = path
            .file_name()
            .zip(vee.file_name())
            .is_some_and(|(name, own)| name.eq_ignore_ascii_case(own));
        has_same_name && path.canonicalize().ok() == vee.canonicalize().ok()
    })
}

/// Starts a game without a shell: the arguments reach the program exactly as given.
#[tauri::command(async)]
pub fn launch_game(
    app: AppHandle,
    program: String,
    args: Vec<String>,
    uid: Option<String>,
) -> Result<(), LaunchError> {
    let turn = next_turn();
    let button = uid.and_then(|uid| button_of(&app.config().identifier, &uid));
    let follower = button.and_then(|button| Some((opener_of(&program)?, button)));
    let follower = follower.map(|(opener, button)| (Follower::new(opener), button));
    let started = launch(&program, &args)?;
    if let Some((follower, button)) = follower {
        follower.follow(turn, started, button);
    }
    Ok(())
}

fn opener_of(program: &str) -> Option<Opener> {
    match parse_program(program).ok()? {
        Program::Steam(_) => Some(Opener::steam(&steam_folder()?)),
        Program::Executable(path) => Some(Opener::program(path)),
    }
}

/// Opens it and says its process. Steam is asked to open the game, so there is none to say.
fn launch(program: &str, args: &[String]) -> Result<Option<u32>, LaunchError> {
    let path = match parse_program(program)? {
        Program::Steam(link) => {
            return tauri_plugin_opener::open_url(link, None::<&str>)
                .map(|()| None)
                .map_err(|_| LaunchError::Failed)
        }
        Program::Executable(path) => path,
    };
    let mut command = Command::new(path);
    command.args(args);
    if let Some(folder) = path.parent() {
        command.current_dir(folder);
    }
    command
        .spawn()
        .map(|process| Some(process.id()))
        .map_err(|error| match error.raw_os_error() {
            Some(NEEDS_ADMIN) => LaunchError::NeedsAdmin,
            _ => LaunchError::Failed,
        })
}

#[cfg(all(test, windows))]
mod tests {
    use super::*;

    const REAL_EXE: &str = r"C:\Windows\System32\where.exe";

    #[test]
    fn knows_who_opens_the_game() {
        assert_eq!(
            opener_of("steam://run/400"),
            steam_folder().map(|folder| Opener::steam(&folder))
        );
        assert_eq!(
            opener_of(REAL_EXE),
            Some(Opener::program(Path::new(REAL_EXE)))
        );
        assert_eq!(opener_of("https://example.com/game.exe"), None);
    }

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
    fn refuses_vee_itself() {
        let vee = std::env::current_exe().unwrap();
        for path in [
            vee.to_string_lossy().into(),
            vee.to_string_lossy().to_uppercase(),
        ] {
            assert_eq!(parse_program(&path), Err(LaunchError::NotSupported));
        }
    }

    #[test]
    fn tells_a_missing_program() {
        assert_eq!(
            launch(r"C:\does-not-exist\game.exe", &[]),
            Err(LaunchError::ProgramNotFound)
        );
    }

    #[test]
    fn starts_a_local_program() {
        let started = launch(REAL_EXE, &["where.exe".into()]).unwrap();
        assert!(started.is_some());
    }
}
