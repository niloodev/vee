//! Keeps the windows of a game in the taskbar button of its shortcut, with the icon the person chose, even when Steam or another launcher opens them.

use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;
use std::time::{Duration, Instant};

use windows::core::{w, Result, BOOL, HSTRING, PWSTR};
use windows::Win32::Foundation::{CloseHandle, HWND, LPARAM};
use windows::Win32::Storage::EnhancedStorage::{
    PKEY_AppUserModel_ID, PKEY_AppUserModel_RelaunchCommand,
    PKEY_AppUserModel_RelaunchDisplayNameResource, PKEY_AppUserModel_RelaunchIconResource,
};
use windows::Win32::System::Com::StructuredStorage::PROPVARIANT;
use windows::Win32::System::Diagnostics::ToolHelp::{
    CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W, TH32CS_SNAPPROCESS,
};
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_WIN32, PROCESS_QUERY_LIMITED_INFORMATION,
};
use windows::Win32::UI::Shell::PropertiesSystem::{IPropertyStore, SHGetPropertyStoreForWindow};
use windows::Win32::UI::Shell::{
    AssocQueryStringW, FOLDERID_Windows, ASSOCF_NONE, ASSOCSTR_EXECUTABLE,
};
use windows::Win32::UI::WindowsAndMessaging::{
    EnumWindows, GetWindow, GetWindowLongPtrW, GetWindowThreadProcessId, IsWindowVisible,
    GWL_EXSTYLE, GW_OWNER, WS_EX_TOOLWINDOW,
};

use crate::shell::{known_folder, plain_text, Com};

/// How long a launcher has to open the game. After that, what it opens is something else.
const LOOK_FOR: Duration = Duration::from_secs(180);
const WHILE_LOOKING: Duration = Duration::from_millis(250);
/// The game is open, but it can still change its first window for another.
const WHILE_OPENING: Duration = Duration::from_secs(1);
const WHILE_PLAYING: Duration = Duration::from_secs(5);
const MAX_PATH: usize = 4096;

/// Counts the games opened, with a shortcut or not: only the last one can be what a launcher is opening now.
static OPENED: AtomicU64 = AtomicU64::new(0);

/// Takes the turn of a game about to open, which ends the search for the one before it.
pub fn next_turn() -> u64 {
    OPENED.fetch_add(1, Ordering::SeqCst) + 1
}

fn is_last(turn: u64) -> bool {
    OPENED.load(Ordering::SeqCst) == turn
}

/// The button of a shortcut in the taskbar.
pub struct Button {
    pub app_id: String,
    pub command: String,
    pub name: String,
    pub icon: PathBuf,
}

impl Button {
    /// Steam and other launchers do not say which button a window belongs to, so the window is told.
    fn take(&self, window: HWND) -> Result<()> {
        let name = plain_text(&self.name);
        let icon = format!("{},0", self.icon.display());
        unsafe {
            let properties: IPropertyStore = SHGetPropertyStoreForWindow(window)?;
            for (key, value) in [
                (&PKEY_AppUserModel_RelaunchCommand, self.command.as_str()),
                (&PKEY_AppUserModel_RelaunchDisplayNameResource, name),
                (&PKEY_AppUserModel_RelaunchIconResource, icon.as_str()),
                (&PKEY_AppUserModel_ID, self.app_id.as_str()),
            ] {
                properties.SetValue(key, &PROPVARIANT::from(value))?;
            }
            properties.Commit()
        }
    }
}

/// Gives a window back to the button of its own program.
fn release(window: HWND) -> Result<()> {
    unsafe {
        let properties: IPropertyStore = SHGetPropertyStoreForWindow(window)?;
        for key in [
            &PKEY_AppUserModel_ID,
            &PKEY_AppUserModel_RelaunchCommand,
            &PKEY_AppUserModel_RelaunchDisplayNameResource,
            &PKEY_AppUserModel_RelaunchIconResource,
        ] {
            properties.SetValue(key, &PROPVARIANT::default())?;
        }
        properties.Commit()
    }
}

#[derive(Clone, Copy)]
struct Process {
    id: u32,
    parent: u32,
}

/// What opens the game: its own program, a launcher or Steam.
#[derive(Debug, PartialEq)]
pub struct Opener {
    program: PathBuf,
    /// Steam opens windows and tools of its own, and they are not the game.
    steam: Option<PathBuf>,
    /// A program of Windows, like the Explorer, opens much more than the game: only what Vee started counts.
    is_shared: bool,
}

impl Opener {
    pub fn program(path: &Path) -> Self {
        let program = folded(path);
        if program.file_name().is_some_and(|name| name == "steam.exe") {
            if let Some(folder) = program.parent() {
                return Self::steam(folder);
            }
        }
        Self {
            is_shared: known_folder(&FOLDERID_Windows)
                .is_some_and(|windows| program.starts_with(folded(&windows))),
            program,
            steam: None,
        }
    }

    pub fn steam(folder: &Path) -> Self {
        let folder = folded(folder);
        Self {
            program: folder.join("steam.exe"),
            steam: Some(folder),
            is_shared: false,
        }
    }

    fn is(&self, path: &Path) -> bool {
        !self.is_shared && self.program == path
    }
}

/// What a process is to the game.
#[derive(Clone, Copy, Debug, PartialEq)]
enum Part {
    Other,
    /// The launcher, open since before the game.
    Launcher,
    /// What Vee opened: the game, or the launcher that opens it.
    Opener,
    Game {
        /// Far from the program that opened it, which is then only a launcher.
        is_elsewhere: bool,
    },
}

#[derive(Clone, Copy)]
struct Known {
    /// Windows uses a number again. With another parent, it is another process.
    parent: u32,
    part: Part,
}

/// Follows what was opened until it closes.
pub struct Follower {
    opener: Opener,
    browser: Option<PathBuf>,
    known: HashMap<u32, Known>,
    /// The game opened its own window, so the ones of the opener are not the game.
    is_launcher: bool,
}

impl Follower {
    /// Call it before opening the game: only what comes after can be part of it.
    pub fn new(opener: Opener) -> Self {
        Self::with(opener, default_browser(), &running(), path_of)
    }

    fn with(
        opener: Opener,
        browser: Option<PathBuf>,
        running: &[Process],
        path_of: impl Fn(u32) -> Option<PathBuf>,
    ) -> Self {
        let known = running
            .iter()
            .map(|process| {
                let is_launcher = path_of(process.id).is_some_and(|path| opener.is(&folded(&path)));
                let part = if is_launcher {
                    Part::Launcher
                } else {
                    Part::Other
                };
                (
                    process.id,
                    Known {
                        parent: process.parent,
                        part,
                    },
                )
            })
            .collect();
        Self {
            opener,
            browser,
            known,
            is_launcher: false,
        }
    }

    /// Joins the windows to the button until the game closes, without holding who called.
    pub fn follow(mut self, turn: u64, started: Option<u32>, button: Button) {
        self.start(started);
        thread::spawn(move || {
            let _com = Com::start();
            let since = Instant::now();
            let mut joined = HashSet::new();
            loop {
                let is_looking = since.elapsed() < LOOK_FOR && is_last(turn);
                self.look(&running(), is_looking, path_of);
                self.join(&button, &mut joined);
                if !is_looking && self.is_over() {
                    return;
                }
                thread::sleep(match (is_looking, joined.is_empty()) {
                    (true, true) => WHILE_LOOKING,
                    (true, false) => WHILE_OPENING,
                    (false, _) => WHILE_PLAYING,
                });
            }
        });
    }

    /// Known from the start, so what it opens is found even when it closes at once.
    fn start(&mut self, started: Option<u32>) {
        if let Some(id) = started {
            let known = Known {
                parent: std::process::id(),
                part: Part::Opener,
            };
            self.known.insert(id, known);
        }
    }

    fn look(
        &mut self,
        running: &[Process],
        is_looking: bool,
        path_of: impl Fn(u32) -> Option<PathBuf>,
    ) {
        let mut gone: HashSet<u32> = self.known.keys().copied().collect();
        let mut new = Vec::new();
        for process in running {
            match self.known.get(&process.id) {
                Some(known) if known.parent == process.parent => {
                    gone.remove(&process.id);
                }
                _ => new.push((*process, path_of(process.id).map(|path| folded(&path)))),
            }
        }
        // A process can come in the list before the one that opened it.
        loop {
            let before = new.len();
            new.retain(|(process, path)| {
                let part = self.part_of(process, path.as_deref(), is_looking);
                if part != Part::Other {
                    gone.remove(&process.id);
                    self.add(process, part);
                }
                part == Part::Other
            });
            if new.len() == before {
                break;
            }
        }
        // Only now: what opened the game can have closed right after it.
        self.known.retain(|id, _| !gone.contains(id));
        for (process, _) in &new {
            self.add(process, Part::Other);
        }
    }

    fn add(&mut self, process: &Process, part: Part) {
        let known = Known {
            parent: process.parent,
            part,
        };
        self.known.insert(process.id, known);
    }

    fn part_of(&self, process: &Process, path: Option<&Path>, is_looking: bool) -> Part {
        let Some(path) = path else {
            return Part::Other;
        };
        if is_looking && self.opener.is(path) {
            return Part::Opener;
        }
        let is_from_game = match self.known.get(&process.parent).map(|known| known.part) {
            Some(Part::Game { .. }) => true,
            Some(Part::Opener | Part::Launcher) => is_looking,
            _ => false,
        };
        if !is_from_game || !self.can_be_game(path) {
            return Part::Other;
        }
        let home = self.opener.program.parent();
        Part::Game {
            is_elsewhere: home.is_none_or(|home| !path.starts_with(home)),
        }
    }

    fn can_be_game(&self, path: &Path) -> bool {
        if self.browser.as_deref() == Some(path) {
            return false;
        }
        let has = |name: &str| path.iter().any(|part| part == name);
        self.opener.steam.as_ref().is_none_or(|folder| {
            (has("steamapps") || !path.starts_with(folder)) && !has("steamworks shared")
        })
    }

    fn join(&mut self, button: &Button, joined: &mut HashSet<isize>) {
        let is_followed = |known: &Known| matches!(known.part, Part::Opener | Part::Game { .. });
        if !self.known.values().any(is_followed) {
            joined.clear();
            return;
        }
        let open: Vec<(HWND, Part)> = windows()
            .into_iter()
            .filter_map(|(window, id)| Some((window, *self.known.get(&id)?)))
            .filter(|(_, known)| is_followed(known))
            .map(|(window, known)| (window, known.part))
            .collect();
        joined.retain(|known| open.iter().any(|(window, _)| window.0 as isize == *known));
        self.see(open.iter().map(|(_, part)| *part));
        for (window, part) in open {
            let id = window.0 as isize;
            match (self.is_game(part), joined.contains(&id)) {
                (true, false) if button.take(window).is_ok() => {
                    joined.insert(id);
                }
                (false, true) if release(window).is_ok() => {
                    joined.remove(&id);
                }
                _ => {}
            }
        }
    }

    fn see(&mut self, mut with_window: impl Iterator<Item = Part>) {
        self.is_launcher =
            self.is_launcher || with_window.any(|part| part == Part::Game { is_elsewhere: true });
    }

    fn is_game(&self, part: Part) -> bool {
        match part {
            Part::Game { .. } => true,
            Part::Opener => !self.is_launcher && self.opener.steam.is_none(),
            Part::Launcher | Part::Other => false,
        }
    }

    fn is_over(&self) -> bool {
        !self.known.values().any(|known| self.is_game(known.part))
    }
}

/// Windows does not tell upper from lower case in a path.
fn folded(path: &Path) -> PathBuf {
    PathBuf::from(path.to_string_lossy().to_lowercase().replace('/', "\\"))
}

fn default_browser() -> Option<PathBuf> {
    let mut path = [0u16; MAX_PATH];
    let mut size = path.len() as u32;
    unsafe {
        AssocQueryStringW(
            ASSOCF_NONE,
            ASSOCSTR_EXECUTABLE,
            w!("https"),
            w!("open"),
            Some(PWSTR(path.as_mut_ptr())),
            &mut size,
        )
    }
    .ok()
    .ok()?;
    let length = path.iter().position(|&unit| unit == 0)?;
    Some(folded(Path::new(
        &HSTRING::from_wide(&path[..length]).to_os_string(),
    )))
}

fn running() -> Vec<Process> {
    let mut processes = Vec::new();
    unsafe {
        let Ok(list) = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) else {
            return processes;
        };
        let mut entry = PROCESSENTRY32W {
            dwSize: size_of::<PROCESSENTRY32W>() as u32,
            ..Default::default()
        };
        let mut next = Process32FirstW(list, &mut entry);
        while next.is_ok() {
            processes.push(Process {
                id: entry.th32ProcessID,
                parent: entry.th32ParentProcessID,
            });
            next = Process32NextW(list, &mut entry);
        }
        let _ = CloseHandle(list);
    }
    processes
}

fn path_of(id: u32) -> Option<PathBuf> {
    let mut path = [0u16; MAX_PATH];
    let mut size = path.len() as u32;
    unsafe {
        let process = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, id).ok()?;
        let read = QueryFullProcessImageNameW(
            process,
            PROCESS_NAME_WIN32,
            PWSTR(path.as_mut_ptr()),
            &mut size,
        );
        let _ = CloseHandle(process);
        read.ok()?;
    }
    let path = HSTRING::from_wide(&path[..size as usize]);
    Some(PathBuf::from(path.to_os_string()))
}

/// The windows that have a button in the taskbar, with the process of each.
fn windows() -> Vec<(HWND, u32)> {
    unsafe extern "system" fn add(window: HWND, list: LPARAM) -> BOOL {
        let list = unsafe { &mut *(list.0 as *mut Vec<(HWND, u32)>) };
        let has_button = unsafe {
            IsWindowVisible(window).as_bool()
                && GetWindow(window, GW_OWNER).is_err()
                && GetWindowLongPtrW(window, GWL_EXSTYLE) as u32 & WS_EX_TOOLWINDOW.0 == 0
        };
        if has_button {
            let mut id = 0;
            unsafe { GetWindowThreadProcessId(window, Some(&mut id)) };
            list.push((window, id));
        }
        true.into()
    }
    let mut list = Vec::new();
    let _ = unsafe { EnumWindows(Some(add), LPARAM(&mut list as *mut _ as isize)) };
    list
}

#[cfg(all(test, windows))]
mod tests {
    use super::*;
    use windows::Win32::UI::WindowsAndMessaging::{
        CreateWindowExW, DestroyWindow, WINDOW_EX_STYLE, WS_OVERLAPPED,
    };

    const VEE: u32 = 1;
    const LAUNCHER: u32 = 2;
    const NEW: u32 = 10;

    /// Its id, who opened it and its path.
    type Fake = (u32, u32, &'static str);

    fn processes(running: &[Fake]) -> Vec<Process> {
        running
            .iter()
            .map(|&(id, parent, _)| Process { id, parent })
            .collect()
    }

    fn paths(running: &[Fake]) -> impl Fn(u32) -> Option<PathBuf> + '_ {
        |id| {
            running
                .iter()
                .find(|process| process.0 == id)
                .map(|process| PathBuf::from(process.2))
        }
    }

    fn look(follower: &mut Follower, is_looking: bool, running: &[Fake]) {
        follower.look(&processes(running), is_looking, paths(running));
    }

    fn follower(opener: Opener, before: &[Fake]) -> Follower {
        let browser = Some(folded(Path::new(r"C:\Web\web.exe")));
        Follower::with(opener, browser, &processes(before), paths(before))
    }

    fn launcher() -> Opener {
        Opener::program(Path::new(r"C:\Launcher\launcher.exe"))
    }

    /// The processes whose windows go to the button.
    fn games(follower: &Follower) -> Vec<u32> {
        let mut games: Vec<u32> = follower
            .known
            .iter()
            .filter(|(_, known)| follower.is_game(known.part))
            .map(|(id, _)| *id)
            .collect();
        games.sort();
        games
    }

    /// As if every process had a window.
    fn see(follower: &mut Follower) {
        let parts: Vec<Part> = follower.known.values().map(|known| known.part).collect();
        follower.see(parts.into_iter());
    }

    #[test]
    fn knows_what_opens_a_game() {
        assert_eq!(
            Opener::program(Path::new(r"C:\Program Files\Steam\Steam.exe")),
            Opener::steam(Path::new("c:/program files/steam"))
        );
        assert!(Opener::program(Path::new(r"C:\Windows\explorer.exe")).is_shared);
        assert!(!launcher().is_shared);
    }

    #[test]
    fn follows_a_game_that_opens_by_itself() {
        let vee = (VEE, 0, r"C:\vee.exe");
        let game = (NEW, VEE, r"D:\Game\Game.exe");
        let mut follower = follower(Opener::program(Path::new(r"D:\Game\game.exe")), &[vee]);

        look(&mut follower, true, &[vee, game]);
        assert_eq!(games(&follower), [NEW]);

        let helper = (11, NEW, r"D:\Game\helper.exe");
        look(&mut follower, true, &[vee, game, helper]);
        see(&mut follower);
        assert_eq!(games(&follower), [NEW, 11]);

        look(&mut follower, false, &[vee]);
        assert!(follower.is_over());
    }

    #[test]
    fn follows_a_game_opened_by_a_launcher_that_was_already_open() {
        let before = [
            (VEE, 0, r"C:\vee.exe"),
            (LAUNCHER, 0, r"C:\Launcher\Launcher.exe"),
            (3, LAUNCHER, r"C:\Launcher\old.exe"),
        ];
        let mut follower = follower(launcher(), &before);

        let mut now = before.to_vec();
        now.extend([
            (13, 12, r"G:\Game\real.exe"),
            (12, LAUNCHER, r"G:\Game\game.exe"),
            (14, LAUNCHER, r"C:\Web\web.exe"),
            (15, 0, r"C:\other.exe"),
        ]);
        look(&mut follower, true, &now);

        assert_eq!(games(&follower), [12, 13]);
    }

    #[test]
    fn finds_the_game_when_what_opened_it_closes_at_once() {
        let game = (12, NEW, r"G:\Game\game.exe");
        let mut started = follower(launcher(), &[]);
        started.start(Some(NEW));
        look(&mut started, true, &[game]);
        assert_eq!(games(&started), [12]);

        let open = (LAUNCHER, 0, r"C:\Launcher\launcher.exe");
        let mut already_open = follower(launcher(), &[open]);
        look(
            &mut already_open,
            true,
            &[(12, LAUNCHER, r"G:\Game\game.exe")],
        );
        assert_eq!(games(&already_open), [12]);

        look(&mut already_open, false, &[(13, 12, r"G:\Game\level.exe")]);
        assert_eq!(games(&already_open), [13]);
    }

    #[test]
    fn the_launcher_stops_being_the_game_when_the_game_opens() {
        let opener = (NEW, VEE, r"C:\Launcher\launcher.exe");
        let game = (11, NEW, r"G:\Game\game.exe");
        let mut follower = follower(launcher(), &[]);

        look(&mut follower, true, &[opener]);
        assert_eq!(games(&follower), [NEW]);

        look(&mut follower, true, &[opener, game]);
        assert_eq!(games(&follower), [NEW, 11]);
        see(&mut follower);
        assert_eq!(games(&follower), [11]);

        look(&mut follower, false, &[opener]);
        assert!(follower.is_over());
    }

    #[test]
    fn ignores_what_the_launcher_opens_later_but_not_what_the_game_opens() {
        let open = (LAUNCHER, 0, r"C:\Launcher\launcher.exe");
        let game = (11, LAUNCHER, r"G:\Game\game.exe");
        let mut follower = follower(launcher(), &[open]);

        look(&mut follower, true, &[open, game]);
        look(
            &mut follower,
            false,
            &[
                open,
                game,
                (12, LAUNCHER, r"G:\Other\other.exe"),
                (13, 11, r"G:\Game\level.exe"),
            ],
        );

        assert_eq!(games(&follower), [11, 13]);
    }

    #[test]
    fn another_game_opened_ends_the_search_for_this_one() {
        let turn = next_turn();
        assert!(is_last(turn));
        next_turn();
        assert!(!is_last(turn));
    }

    #[test]
    fn a_number_used_again_is_another_process() {
        let open = (LAUNCHER, 0, r"C:\Launcher\launcher.exe");
        let mut follower = follower(launcher(), &[open, (11, 0, r"C:\old.exe")]);

        look(
            &mut follower,
            true,
            &[open, (11, LAUNCHER, r"G:\Game\game.exe")],
        );
        assert_eq!(games(&follower), [11]);

        look(&mut follower, false, &[open, (11, 0, r"C:\notes.exe")]);
        assert!(follower.is_over());
    }

    #[test]
    fn a_program_of_windows_only_counts_for_what_vee_started() {
        let desktop = (LAUNCHER, 0, r"C:\Windows\explorer.exe");
        let opener = Opener::program(Path::new(r"C:\Windows\explorer.exe"));
        let mut follower = follower(opener, &[desktop]);
        follower.start(Some(NEW));

        look(
            &mut follower,
            true,
            &[
                desktop,
                (11, LAUNCHER, r"C:\notes.exe"),
                (12, NEW, r"G:\Game\game.exe"),
            ],
        );

        assert_eq!(games(&follower), [12]);
    }

    #[test]
    fn tells_a_game_of_steam_from_the_tools_of_steam() {
        let steam = (LAUNCHER, 0, r"C:\Program Files\Steam\steam.exe");
        let mut follower = follower(Opener::steam(Path::new("c:/program files/steam")), &[]);

        look(
            &mut follower,
            true,
            &[
                steam,
                (
                    11,
                    LAUNCHER,
                    r"C:\Program Files\Steam\bin\steamwebhelper.exe",
                ),
                (
                    12,
                    LAUNCHER,
                    r"C:\Program Files\Steam\steamapps\common\Steamworks Shared\setup.exe",
                ),
                (
                    13,
                    LAUNCHER,
                    r"C:\Program Files\Steam\steamapps\common\Game\game.exe",
                ),
                (
                    14,
                    LAUNCHER,
                    r"E:\SteamLibrary\steamapps\common\Game\game.exe",
                ),
                (15, LAUNCHER, r"D:\Emulator\emulator.exe"),
            ],
        );
        assert_eq!(games(&follower), [13, 14, 15]);

        look(&mut follower, false, &[steam]);
        assert!(follower.is_over());
    }

    #[test]
    fn a_window_takes_the_button_of_the_shortcut_and_gives_it_back() {
        let _com = Com::start();
        let button = Button {
            app_id: "com.vee.test.game.abc".into(),
            command: r#""C:\vee.exe" --play abc"#.into(),
            name: r"@\\server\file.dll,-1".into(),
            icon: PathBuf::from(r"C:\icons\abc.ico"),
        };
        unsafe {
            let window = CreateWindowExW(
                WINDOW_EX_STYLE::default(),
                w!("STATIC"),
                w!("A game"),
                WS_OVERLAPPED,
                0,
                0,
                10,
                10,
                None,
                None,
                None,
                None,
            )
            .unwrap();
            button.take(window).unwrap();

            let properties: IPropertyStore = SHGetPropertyStoreForWindow(window).unwrap();
            for (key, value) in [
                (&PKEY_AppUserModel_ID, button.app_id.as_str()),
                (&PKEY_AppUserModel_RelaunchCommand, button.command.as_str()),
                (
                    &PKEY_AppUserModel_RelaunchDisplayNameResource,
                    r"\\server\file.dll,-1",
                ),
                (
                    &PKEY_AppUserModel_RelaunchIconResource,
                    r"C:\icons\abc.ico,0",
                ),
            ] {
                assert_eq!(properties.GetValue(key).unwrap().to_string(), value);
            }
            release(window).unwrap();
            assert!(properties
                .GetValue(&PKEY_AppUserModel_ID)
                .unwrap()
                .is_empty());
            DestroyWindow(window).unwrap();
        }
    }

    #[test]
    fn finds_this_process_and_who_opened_it() {
        let id = std::process::id();
        let process = running().into_iter().find(|process| process.id == id);
        assert!(process.is_some_and(|process| process.parent != 0));
        assert_eq!(path_of(id), std::env::current_exe().ok());
    }
}
