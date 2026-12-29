//! Windows shortcuts that open a game through Vee. The shortcut files are the only record, so one that the person deletes does not come back.

use std::fs;
use std::io::{self, Cursor};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::Duration;

use base64::prelude::{Engine, BASE64_STANDARD, BASE64_URL_SAFE_NO_PAD};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager, State};
use windows::core::{factory, HSTRING};
use windows::Win32::UI::Shell::{
    FOLDERID_Desktop, FOLDERID_Programs, FOLDERID_RoamingAppData, FOLDERID_UserPinned, IShellItem,
    SHCreateItemFromParsingName, SetCurrentProcessExplicitAppUserModelID,
};
use windows::UI::Shell::{ITaskbarManagerDesktopAppSupportStatics, TaskbarManager};

use crate::shell::{
    known_folder, plain_text, read_description, read_link, tell_changed, write_link, Com, NewLink,
};
use crate::taskbar::Button;

const PLAY: &str = "--play";
const REMOVE_ALL: &str = "--remove-shortcuts";
const PLAY_EVENT: &str = "play-requested";
const ICONS_DIR: &str = "shortcuts";
const ICON_SIZES: [u32; 6] = [16, 24, 32, 48, 64, 256];
const MAX_ICON_TEXT: usize = 1_000_000;
/// The taskbar takes ids of up to 128 characters.
const MAX_UID: usize = 64;
const MAX_NAME: usize = 100;
const MAX_SAME_NAME: usize = 100;
const RESERVED_NAMES: [&str; 4] = ["CON", "PRN", "AUX", "NUL"];
const INDEX_TRIES: u32 = 40;
const INDEX_WAIT: Duration = Duration::from_millis(250);
const PIN_WAIT: Duration = Duration::from_millis(500);

#[derive(Clone, Copy, Debug, PartialEq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Place {
    Desktop,
    StartMenu,
}

#[derive(Debug, Default, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Places {
    desktop: bool,
    start_menu: bool,
    taskbar: bool,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum ShortcutError {
    Unsupported,
    NotSaved,
    NotRemoved,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Pinned {
    Yes,
    /// The person said no, or a rule of this computer did.
    No,
    /// This Windows does not let a program ask.
    Unavailable,
}

#[derive(Deserialize)]
pub struct Game {
    uid: String,
    title: String,
    /// The same picture as PNG in every size, or none to use the icon of Vee.
    icons: Vec<String>,
}

/// The game a shortcut asked for, until the window takes it.
#[derive(Default)]
pub struct PlayRequest(Mutex<Option<String>>);

/// One change at a time: the files are read before they are written.
static CHANGING: Mutex<()> = Mutex::new(());

/// The id of a game as it goes in a path, in an argument and in the taskbar. An imported one can have any text.
fn key_of(uid: &str) -> Option<String> {
    (!uid.is_empty() && uid.len() <= MAX_UID).then(|| BASE64_URL_SAFE_NO_PAD.encode(uid))
}

fn uid_of(key: &str) -> Option<String> {
    let uid = String::from_utf8(BASE64_URL_SAFE_NO_PAD.decode(key).ok()?).ok()?;
    (!uid.is_empty() && uid.len() <= MAX_UID).then_some(uid)
}

/// The game in the arguments of Vee, when a shortcut opened it.
pub fn game_to_play<Text: AsRef<str>>(args: &[Text]) -> Option<String> {
    let at = args.iter().position(|arg| arg.as_ref() == PLAY)?;
    uid_of(args.get(at + 1)?.as_ref())
}

pub fn asks_to_remove_all<Text: AsRef<str>>(args: &[Text]) -> bool {
    args.iter().any(|arg| arg.as_ref() == REMOVE_ALL)
}

fn is_reserved(name: &str) -> bool {
    let start = name.split('.').next().unwrap_or(name).trim_end();
    let has_number = |prefix: &str| {
        start.len() == 4
            && start.is_char_boundary(3)
            && start[..3].eq_ignore_ascii_case(prefix)
            && start.ends_with(|digit: char| digit.is_ascii_digit())
    };
    RESERVED_NAMES
        .iter()
        .any(|reserved| start.eq_ignore_ascii_case(reserved))
        || has_number("COM")
        || has_number("LPT")
}

/// The title as Windows takes it in the name of a file.
fn file_name(title: &str) -> String {
    let allowed: String = title
        .chars()
        .map(|letter| match letter {
            '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*' => ' ',
            control if control.is_control() => ' ',
            other => other,
        })
        .collect();
    let words: Vec<&str> = allowed.split_whitespace().collect();
    let short: String = words.join(" ").chars().take(MAX_NAME).collect();
    let name = short.trim_matches(['.', ' ']);
    if name.is_empty() || is_reserved(name) {
        return format!("Vee {name}").trim_end().to_owned();
    }
    name.to_owned()
}

fn numbered(name: &str, number: usize) -> String {
    if number == 1 {
        format!("{name}.lnk")
    } else {
        format!("{name} ({number}).lnk")
    }
}

/// Whether Vee gave this name, and not the person.
fn is_named_after(path: &Path, title: &str) -> bool {
    let name = file_name(title);
    path.file_name().is_some_and(|found| {
        (1..=MAX_SAME_NAME).any(|number| found.eq_ignore_ascii_case(numbered(&name, number)))
    })
}

fn free_path(folder: &Path, title: &str) -> io::Result<PathBuf> {
    let name = file_name(title);
    (1..=MAX_SAME_NAME)
        .map(|number| folder.join(numbered(&name, number)))
        .find(|path| !path.exists())
        .ok_or_else(|| io::Error::from(io::ErrorKind::AlreadyExists))
}

fn is_png_of(size: u32, content: &[u8]) -> bool {
    let Ok(mut reader) = png::Decoder::new(Cursor::new(content)).read_info() else {
        return false;
    };
    let info = reader.info();
    let is_right_size = info.width == size && info.height == size;
    let Some(length) = reader.output_buffer_size().filter(|_| is_right_size) else {
        return false;
    };
    reader.next_frame(&mut vec![0; length]).is_ok()
}

/// Puts the pictures together in an `.ico`, which takes PNG as it is.
fn build_icon(pictures: &[String]) -> Option<Vec<u8>> {
    if pictures.len() != ICON_SIZES.len() {
        return None;
    }
    let mut start = Vec::from([0, 0, 1, 0, ICON_SIZES.len() as u8, 0]);
    let mut body = Vec::new();
    let body_at = start.len() + 16 * ICON_SIZES.len();
    for (size, picture) in ICON_SIZES.into_iter().zip(pictures) {
        if picture.len() > MAX_ICON_TEXT {
            return None;
        }
        let content = BASE64_STANDARD.decode(picture).ok()?;
        if !is_png_of(size, &content) {
            return None;
        }
        // 256 does not fit in the byte, and is written as 0.
        let side = u8::try_from(size).unwrap_or(0);
        start.extend([side, side, 0, 0, 1, 0, 32, 0]);
        start.extend((content.len() as u32).to_le_bytes());
        start.extend(((body_at + body.len()) as u32).to_le_bytes());
        body.extend(content);
    }
    start.extend(body);
    Some(start)
}

struct Found {
    path: PathBuf,
    uid: String,
    title: String,
}

/// Where the shortcuts of this copy of Vee are.
struct Home {
    program: PathBuf,
    identifier: String,
    icons: PathBuf,
    desktop: PathBuf,
    start_menu: PathBuf,
    /// Windows keeps its own copy of what is pinned there. Vee only looks.
    taskbar: Option<PathBuf>,
}

impl Home {
    fn new(identifier: &str) -> Option<Self> {
        let folder = if identifier.ends_with(".dev") {
            "Vee games (dev)"
        } else {
            "Vee games"
        };
        Some(Self {
            program: std::env::current_exe().ok()?,
            identifier: identifier.to_owned(),
            icons: known_folder(&FOLDERID_RoamingAppData)?
                .join(identifier)
                .join(ICONS_DIR),
            desktop: known_folder(&FOLDERID_Desktop)?,
            start_menu: known_folder(&FOLDERID_Programs)?.join(folder),
            taskbar: known_folder(&FOLDERID_UserPinned).map(|pinned| pinned.join("TaskBar")),
        })
    }

    fn folder(&self, place: Place) -> &Path {
        match place {
            Place::Desktop => &self.desktop,
            Place::StartMenu => &self.start_menu,
        }
    }

    fn app_id(&self, key: &str) -> String {
        format!("{}.game.{key}", self.identifier)
    }

    /// Two keys can differ only in upper and lower case, which are the same in the name of a file.
    fn icon_of(&self, key: &str) -> PathBuf {
        let uid = uid_of(key).unwrap_or_default();
        let name: String = uid.bytes().map(|byte| format!("{byte:02x}")).collect();
        self.icons.join(format!("{name}.ico"))
    }

    fn read(&self, path: PathBuf) -> Option<Found> {
        let is_shortcut = path
            .extension()
            .is_some_and(|extension| extension.eq_ignore_ascii_case("lnk"));
        let link = is_shortcut.then(|| read_link(&path).ok())??;
        let is_ours = self
            .program
            .as_os_str()
            .eq_ignore_ascii_case(link.target.as_str());
        let args: Vec<&str> = link.args.split_whitespace().collect();
        let uid = is_ours.then(|| game_to_play(&args))??;
        Some(Found {
            title: read_description(&path).ok()?,
            path,
            uid,
        })
    }

    /// The shortcuts of Vee in a folder. The others are not even listed.
    fn found_in(&self, folder: &Path) -> Vec<Found> {
        let Ok(entries) = fs::read_dir(folder) else {
            return Vec::new();
        };
        entries
            .flatten()
            .filter_map(|entry| self.read(entry.path()))
            .collect()
    }

    /// The taskbar included.
    fn found_everywhere(&self) -> impl Iterator<Item = Found> + '_ {
        [
            Some(&self.desktop),
            Some(&self.start_menu),
            self.taskbar.as_ref(),
        ]
        .into_iter()
        .flatten()
        .flat_map(|folder| self.found_in(folder))
    }

    fn found_of(&self, place: Place, uid: &str) -> Vec<Found> {
        let mut found = self.found_in(self.folder(place));
        found.retain(|shortcut| shortcut.uid == uid);
        found
    }

    fn is_pinned(&self, uid: &str) -> bool {
        self.taskbar.as_deref().is_some_and(|folder| {
            self.found_in(folder)
                .iter()
                .any(|shortcut| shortcut.uid == uid)
        })
    }

    fn places_of(&self, uid: &str) -> Places {
        Places {
            desktop: !self.found_of(Place::Desktop, uid).is_empty(),
            start_menu: !self.found_of(Place::StartMenu, uid).is_empty(),
            taskbar: self.is_pinned(uid),
        }
    }

    fn button_of(&self, uid: &str) -> Option<Button> {
        let key = key_of(uid)?;
        let shortcut = self
            .found_everywhere()
            .find(|shortcut| shortcut.uid == uid)?;
        Some(Button {
            app_id: self.app_id(&key),
            command: format!("\"{}\" {PLAY} {key}", self.program.display()),
            name: shortcut.title,
            icon: self.icon_of(&key),
        })
    }

    fn games(&self) -> Vec<String> {
        let mut games: Vec<String> = self
            .found_everywhere()
            .map(|shortcut| shortcut.uid)
            .collect();
        games.sort();
        games.dedup();
        games
    }

    /// Leaves the icon of the game as it is now, and says if that changed it. The path never changes, because what is pinned points to it.
    fn save_icon(&self, key: &str, game: &Game) -> Result<bool, ShortcutError> {
        let path = self.icon_of(key);
        let icon = if game.icons.is_empty() {
            include_bytes!("../icons/icon.ico").to_vec()
        } else {
            build_icon(&game.icons).ok_or(ShortcutError::Unsupported)?
        };
        if fs::read(&path).is_ok_and(|current| current == icon) {
            return Ok(false);
        }
        fs::create_dir_all(&self.icons)
            .and_then(|()| fs::write(path, icon))
            .map_err(not_saved)?;
        Ok(true)
    }

    fn save_link(&self, path: &Path, key: &str, title: &str) -> Result<(), ShortcutError> {
        write_link(
            path,
            &NewLink {
                target: &self.program,
                args: &format!("{PLAY} {key}"),
                description: title,
                icon: &self.icon_of(key),
                app_id: &self.app_id(key),
            },
        )
        .map_err(not_saved)
    }

    fn create(&self, place: Place, game: &Game) -> Result<(), ShortcutError> {
        let key = key_of(&game.uid).ok_or(ShortcutError::Unsupported)?;
        let has_new_icon = self.save_icon(&key, game)?;
        if self.found_of(place, &game.uid).is_empty() {
            let folder = self.folder(place);
            fs::create_dir_all(folder).map_err(not_saved)?;
            let path = free_path(folder, &game.title).map_err(not_saved)?;
            self.save_link(&path, &key, &game.title)?;
            tell_changed(&path, has_new_icon);
        }
        Ok(())
    }

    /// Takes a new title and a new icon to the shortcuts there are. A name the person gave stays.
    fn refresh(&self, game: &Game) -> Result<(), ShortcutError> {
        let key = key_of(&game.uid).ok_or(ShortcutError::Unsupported)?;
        let has_new_icon = self.save_icon(&key, game)?;
        for place in [Place::Desktop, Place::StartMenu] {
            for shortcut in self.found_of(place, &game.uid) {
                if shortcut.title != plain_text(&game.title) {
                    let is_ours = is_named_after(&shortcut.path, &shortcut.title);
                    let path = if is_ours && !is_named_after(&shortcut.path, &game.title) {
                        let path = free_path(self.folder(place), &game.title).map_err(not_saved)?;
                        fs::rename(&shortcut.path, &path).map_err(not_saved)?;
                        tell_changed(&shortcut.path, false);
                        path
                    } else {
                        shortcut.path
                    };
                    self.save_link(&path, &key, &game.title)?;
                    tell_changed(&path, has_new_icon);
                } else if has_new_icon {
                    tell_changed(&shortcut.path, true);
                }
            }
        }
        if has_new_icon {
            tell_changed(&self.icon_of(&key), true);
        }
        Ok(())
    }

    fn remove(&self, place: Place, uid: &str) -> Result<(), ShortcutError> {
        for shortcut in self.found_of(place, uid) {
            fs::remove_file(&shortcut.path).map_err(not_removed)?;
            tell_changed(&shortcut.path, false);
        }
        if place == Place::StartMenu {
            // Only goes when it is empty.
            let _ = fs::remove_dir(&self.start_menu);
        }
        if self.places_of(uid) == Places::default() {
            if let Some(key) = key_of(uid) {
                let _ = fs::remove_file(self.icon_of(&key));
            }
        }
        Ok(())
    }

    fn forget(&self, uid: &str) -> Result<(), ShortcutError> {
        self.remove(Place::Desktop, uid)
            .and(self.remove(Place::StartMenu, uid))
    }
}

fn not_saved(error: impl std::fmt::Display) -> ShortcutError {
    log::error!("shortcut: {error}");
    ShortcutError::NotSaved
}

fn not_removed(error: impl std::fmt::Display) -> ShortcutError {
    log::error!("shortcut: {error}");
    ShortcutError::NotRemoved
}

/// Runs with COM on this thread, and one at a time.
fn at_home<Answer>(
    identifier: &str,
    act: impl FnOnce(&Home) -> Result<Answer, ShortcutError>,
) -> Result<Answer, ShortcutError> {
    let _com = Com::start();
    let _changing = CHANGING.lock().map_err(not_saved)?;
    act(&Home::new(identifier).ok_or(ShortcutError::Unsupported)?)
}

/// Keeps the window of Vee in its own button of the taskbar, even when the shortcut of a game opened it.
pub fn name_process(identifier: &str) {
    let _ = unsafe { SetCurrentProcessExplicitAppUserModelID(&HSTRING::from(identifier)) };
}

/// Called while Vee is being removed from the computer: without it, no shortcut would open anything.
pub fn remove_all(identifier: &str) {
    let _ = at_home(identifier, |home| {
        for uid in home.games() {
            let _ = home.forget(&uid);
        }
        Ok(())
    });
}

/// The button the windows of a game go to. None when it has no shortcut.
pub fn button_of(identifier: &str, uid: &str) -> Option<Button> {
    at_home(identifier, |home| Ok(home.button_of(uid))).ok()?
}

/// Keeps the game for the window, and tells it. A window still loading takes it when it is ready.
pub fn ask_to_play(app: &AppHandle, uid: String) {
    if let Ok(mut request) = app.state::<PlayRequest>().0.lock() {
        *request = Some(uid);
    }
    let _ = app.emit_to(crate::MAIN_WINDOW, PLAY_EVENT, ());
}

#[tauri::command]
pub fn take_play_request(request: State<PlayRequest>) -> Option<String> {
    request.0.lock().ok()?.take()
}

/// The games that have a shortcut somewhere.
#[tauri::command(async)]
pub fn shortcut_games(app: AppHandle) -> Result<Vec<String>, ShortcutError> {
    at_home(&app.config().identifier, |home| Ok(home.games()))
}

#[tauri::command(async)]
pub fn shortcut_places(app: AppHandle, uid: String) -> Result<Places, ShortcutError> {
    at_home(&app.config().identifier, |home| Ok(home.places_of(&uid)))
}

#[tauri::command(async)]
pub fn create_shortcut(app: AppHandle, place: Place, game: Game) -> Result<Places, ShortcutError> {
    at_home(&app.config().identifier, |home| {
        home.create(place, &game)?;
        Ok(home.places_of(&game.uid))
    })
}

#[tauri::command(async)]
pub fn remove_shortcut(app: AppHandle, place: Place, uid: String) -> Result<Places, ShortcutError> {
    at_home(&app.config().identifier, |home| {
        home.remove(place, &uid)?;
        Ok(home.places_of(&uid))
    })
}

#[tauri::command(async)]
pub fn refresh_shortcuts(app: AppHandle, game: Game) -> Result<(), ShortcutError> {
    at_home(&app.config().identifier, |home| home.refresh(&game))
}

/// Removes every shortcut of a game that left the library. What is pinned, only the person can take out.
#[tauri::command(async)]
pub fn forget_shortcuts(app: AppHandle, uid: String) -> Result<(), ShortcutError> {
    at_home(&app.config().identifier, |home| home.forget(&uid))
}

fn can_ask_to_pin() -> bool {
    factory::<TaskbarManager, ITaskbarManagerDesktopAppSupportStatics>().is_ok()
}

/// Windows takes a moment to list a shortcut that was just created, and only pins the ones it lists.
async fn wait_for_listing(app_id: &str) -> bool {
    let name = HSTRING::from(format!("shell:AppsFolder\\{app_id}"));
    for _ in 0..INDEX_TRIES {
        let is_listed = {
            let _com = Com::start();
            unsafe { SHCreateItemFromParsingName::<_, _, IShellItem>(&name, None) }.is_ok()
        };
        if is_listed {
            return true;
        }
        tokio::time::sleep(INDEX_WAIT).await;
    }
    false
}

/// Asks Windows to pin the shortcut of the Start menu, and Windows asks the person. It pins the app that asks, so for a moment Vee goes by the id of the game.
#[tauri::command]
pub async fn pin_to_taskbar(app: AppHandle, uid: String) -> Result<Pinned, ShortcutError> {
    let identifier = app.config().identifier.clone();
    let key = key_of(&uid).ok_or(ShortcutError::Unsupported)?;
    let app_id = format!("{identifier}.game.{key}");
    if !can_ask_to_pin() || !wait_for_listing(&app_id).await {
        return Ok(Pinned::Unavailable);
    }

    let (sender, receiver) = tokio::sync::oneshot::channel();
    app.run_on_main_thread(move || {
        name_process(&app_id);
        let asked =
            TaskbarManager::GetDefault().and_then(|manager| manager.RequestPinCurrentAppAsync());
        let _ = sender.send(asked);
    })
    .map_err(not_saved)?;
    let asked = receiver.await;
    // Windows reads the id a little after it is asked.
    tokio::time::sleep(PIN_WAIT).await;
    name_process(&identifier);

    let answer = match asked.map_err(not_saved)? {
        Ok(question) => question.await,
        Err(error) => Err(error),
    };
    Ok(match answer {
        Ok(true) => Pinned::Yes,
        Ok(false) => Pinned::No,
        Err(error) => {
            log::warn!("pin to the taskbar: {error}");
            Pinned::Unavailable
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::temp_dir;

    fn home(name: &str) -> (PathBuf, Home) {
        let dir = temp_dir(name);
        for folder in ["desktop", "taskbar"] {
            fs::create_dir_all(dir.join(folder)).unwrap();
        }
        let home = Home {
            program: std::env::current_exe().unwrap(),
            identifier: "com.vee.test".into(),
            icons: dir.join("icons"),
            desktop: dir.join("desktop"),
            start_menu: dir.join("menu").join("Vee games"),
            taskbar: Some(dir.join("taskbar")),
        };
        fs::create_dir_all(dir.join("menu")).unwrap();
        (dir, home)
    }

    fn picture(size: u32, shade: u8) -> String {
        let mut content = Vec::new();
        let mut encoder = png::Encoder::new(&mut content, size, size);
        encoder.set_color(png::ColorType::Rgba);
        encoder
            .write_header()
            .unwrap()
            .write_image_data(&vec![shade; (size * size * 4) as usize])
            .unwrap();
        BASE64_STANDARD.encode(content)
    }

    fn pictures(shade: u8) -> Vec<String> {
        ICON_SIZES.map(|size| picture(size, shade)).to_vec()
    }

    fn game(title: &str, icons: Vec<String>) -> Game {
        Game {
            uid: "a game/..\\1".into(),
            title: title.into(),
            icons,
        }
    }

    fn names(folder: &Path) -> Vec<String> {
        let mut names: Vec<String> = fs::read_dir(folder)
            .into_iter()
            .flatten()
            .flatten()
            .map(|entry| entry.file_name().into_string().unwrap())
            .collect();
        names.sort();
        names
    }

    #[test]
    fn reads_the_game_from_the_arguments() {
        let key = key_of("a game/..\\1").unwrap();
        assert!(!key.contains(['/', '\\', '.', ' ']));
        assert_eq!(
            game_to_play(&["vee.exe", PLAY, &key]).as_deref(),
            Some("a game/..\\1")
        );
        for args in [
            vec!["vee.exe"],
            vec!["vee.exe", PLAY],
            vec!["vee.exe", PLAY, "not a key"],
            vec!["vee.exe", PLAY, ""],
        ] {
            assert_eq!(game_to_play(&args), None, "{args:?}");
        }
        assert_eq!(key_of(""), None);
        assert_eq!(key_of(&"x".repeat(MAX_UID + 1)), None);
    }

    #[test]
    fn the_longest_id_fits_in_the_taskbar() {
        let key = key_of(&"x".repeat(MAX_UID)).unwrap();
        assert!(format!("com.vee.app.dev.game.{key}").len() <= 128);
    }

    #[test]
    fn names_a_file_after_any_title() {
        for (title, name) in [
            ("Portal 2", "Portal 2"),
            ("Half-Life: Alyx", "Half-Life Alyx"),
            (r"..\..\evil", "evil"),
            ("What?*  ", "What"),
            ("???", "Vee"),
            ("CON", "Vee CON"),
            ("com1.txt", "Vee com1.txt"),
            ("Compass", "Compass"),
            ("Ôri é 日本", "Ôri é 日本"),
        ] {
            assert_eq!(file_name(title), name, "{title}");
        }
        assert_eq!(file_name(&"é".repeat(300)).chars().count(), MAX_NAME);
    }

    #[test]
    fn builds_an_icon_only_with_the_right_pictures() {
        let icon = build_icon(&pictures(9)).unwrap();
        assert_eq!(&icon[..6], [0, 0, 1, 0, 6, 0]);
        assert_eq!(icon[6 + 16 * 5], 0);

        let mut swapped = pictures(9);
        swapped.swap(0, 1);
        let mut broken = pictures(9);
        broken[2] = BASE64_STANDARD.encode(b"not a picture");
        assert_eq!(build_icon(&swapped), None);
        assert_eq!(build_icon(&broken), None);
        assert_eq!(build_icon(&pictures(9)[..5]), None);
    }

    #[test]
    fn the_window_draws_the_sizes_this_side_reads() {
        let window = include_str!("../../src/core/models/shortcuts/shortcuts.constants.ts");
        assert!(window.contains(&format!("ICON_SIZES = {ICON_SIZES:?};")));
    }

    #[test]
    fn creates_a_shortcut_once_and_removes_it() {
        let _com = Com::start();
        let (dir, home) = home("shortcut-once");
        let game = game("Portal: 2", pictures(1));

        for place in [Place::Desktop, Place::StartMenu, Place::Desktop] {
            home.create(place, &game).unwrap();
        }
        assert_eq!(names(&home.desktop), ["Portal 2.lnk"]);
        assert_eq!(names(&home.start_menu), ["Portal 2.lnk"]);
        assert_eq!(home.games(), std::slice::from_ref(&game.uid));
        assert!(crate::shell::read_icon(&home.icon_of(&key_of(&game.uid).unwrap())).is_some());

        home.remove(Place::Desktop, &game.uid).unwrap();
        assert_eq!(names(&home.icons).len(), 1);
        home.remove(Place::StartMenu, &game.uid).unwrap();
        assert_eq!(home.places_of(&game.uid), Places::default());
        assert!(!home.start_menu.exists());
        assert!(names(&home.icons).is_empty());
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn never_writes_a_title_that_windows_would_look_up() {
        let _com = Com::start();
        let (dir, home) = home("shortcut-address");
        let title = r"@\\server\file.dll,-1";
        home.create(Place::Desktop, &game(title, pictures(1)))
            .unwrap();

        let found = home.found_of(Place::Desktop, "a game/..\\1").remove(0);
        assert_eq!(found.title, r"\\server\file.dll,-1");
        let written = fs::metadata(&found.path).unwrap().modified().unwrap();
        home.refresh(&game(title, pictures(1))).unwrap();
        let after = fs::metadata(&found.path).unwrap().modified().unwrap();
        assert_eq!(after, written);
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn each_game_has_its_own_icon() {
        let (dir, home) = home("shortcut-icons");
        let icons = ["aba", "abG"].map(|uid| home.icon_of(&key_of(uid).unwrap()));
        assert!(!icons[0]
            .as_os_str()
            .eq_ignore_ascii_case(icons[1].as_os_str()));
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn a_game_has_a_button_only_with_a_shortcut() {
        let _com = Com::start();
        let (dir, home) = home("shortcut-button");
        let game = game("Portal: 2", pictures(1));
        assert!(home.button_of(&game.uid).is_none());

        home.create(Place::Desktop, &game).unwrap();
        let button = home.button_of(&game.uid).unwrap();

        let key = key_of(&game.uid).unwrap();
        assert_eq!(button.app_id, home.app_id(&key));
        assert_eq!(button.name, "Portal: 2");
        assert_eq!(button.icon, home.icon_of(&key));
        assert!(button.command.starts_with('"'));
        assert!(button.command.ends_with(&format!("\" --play {key}")));
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn never_touches_a_shortcut_of_something_else() {
        let _com = Com::start();
        let (dir, home) = home("shortcut-others");
        let other = home.desktop.join("Portal 2.lnk");
        fs::write(&other, "someone else").unwrap();
        let game = game("Portal 2", vec![]);

        home.create(Place::Desktop, &game).unwrap();
        assert_eq!(names(&home.desktop), ["Portal 2 (2).lnk", "Portal 2.lnk"]);
        home.forget(&game.uid).unwrap();

        assert_eq!(names(&home.desktop), ["Portal 2.lnk"]);
        assert_eq!(fs::read(other).unwrap(), b"someone else");
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn follows_the_title_and_the_icon_but_not_over_a_name_of_the_person() {
        let _com = Com::start();
        let (dir, home) = home("shortcut-follow");
        home.create(Place::Desktop, &game("Old", pictures(1)))
            .unwrap();
        home.create(Place::StartMenu, &game("Old", pictures(1)))
            .unwrap();
        fs::rename(
            home.desktop.join("Old.lnk"),
            home.desktop.join("My game.lnk"),
        )
        .unwrap();
        let icon = home.icon_of(&key_of("a game/..\\1").unwrap());
        let before = fs::read(&icon).unwrap();

        home.refresh(&game("New", pictures(200))).unwrap();

        assert_eq!(names(&home.desktop), ["My game.lnk"]);
        assert_eq!(names(&home.start_menu), ["New.lnk"]);
        assert_ne!(fs::read(&icon).unwrap(), before);
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn keeps_the_icon_of_a_game_that_is_still_pinned() {
        let _com = Com::start();
        let (dir, home) = home("shortcut-pinned");
        let game = game("Portal 2", pictures(1));
        home.create(Place::StartMenu, &game).unwrap();
        fs::copy(
            home.start_menu.join("Portal 2.lnk"),
            dir.join("taskbar").join("Portal 2.lnk"),
        )
        .unwrap();

        home.forget(&game.uid).unwrap();

        assert!(home.places_of(&game.uid).taskbar);
        assert_eq!(names(&dir.join("taskbar")), ["Portal 2.lnk"]);
        assert_eq!(names(&home.icons).len(), 1);
        fs::remove_dir_all(dir).unwrap();
    }
}
