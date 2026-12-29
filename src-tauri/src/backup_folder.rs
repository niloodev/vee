//! Copies of the library in a folder the person chose, such as the one of OneDrive. The window never says a path: the folder comes from the picker of Windows and is kept in a file of this computer, outside of the database.

use std::fs::{self, File};
use std::io;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use sqlx::sqlite::{SqliteConnectOptions, SqliteConnection};
use sqlx::{ConnectOptions, Connection};
use tauri::{AppHandle, State, WebviewWindow};
use time::{Date, OffsetDateTime, UtcOffset};
use windows::Win32::Foundation::HWND;

use crate::backup::{
    backup_name, data_dir, parse_backup_name, BackupName, LibraryFile, BACKUPS_DIR, DATABASE_FILE,
};
use crate::files::{read_limited, rename_patiently};
use crate::shell::{self, Com};

const SETTINGS_FILE: &str = "backup-folder.json";
const MAX_SETTINGS: u64 = 64 * 1024;
const DRAFT_FILE: &str = "outgoing.db";
/// One copy for each day, so many copies in one day never push the other days out.
const KEPT_DAYS: usize = 10;
const MAX_COMPUTER_NAME: usize = 32;
const PARTIAL: &str = ".partial";

#[derive(Serialize, Deserialize)]
struct Settings {
    folder: PathBuf,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderStatus {
    folder: PathBuf,
    is_there: bool,
    last_copy_at: Option<String>,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum FolderTrouble {
    PickerNotOpened,
    NotSaved,
    SettingsNotRead,
    NotChosen,
    Missing,
    NotCopied,
}

/// The app of development keeps its copies apart, even in the same folder.
fn subfolder(identifier: &str) -> &'static str {
    if identifier.ends_with(".dev") {
        "Vee backups (dev)"
    } else {
        "Vee backups"
    }
}

/// Where the copies go. Choosing the folder of the copies itself, as in a second computer, does not nest another one.
fn copies_in(chosen: &Path, subfolder: &str) -> PathBuf {
    if chosen.file_name().is_some_and(|name| name == subfolder) {
        chosen.into()
    } else {
        chosen.join(subfolder)
    }
}

pub fn computer_name() -> String {
    computer_name_from(&std::env::var("COMPUTERNAME").unwrap_or_default())
}

fn computer_name_from(name: &str) -> String {
    let safe: String = name
        .chars()
        .take(MAX_COMPUTER_NAME)
        .map(|letter| {
            if letter.is_ascii_alphanumeric() {
                letter
            } else {
                '-'
            }
        })
        .collect();
    if safe.is_empty() {
        "PC".into()
    } else {
        safe
    }
}

/// Nothing when no folder was ever chosen. One that could not be read is an error, not a choice to have no copies.
fn chosen_folder(data_dir: &Path) -> Result<Option<PathBuf>, FolderTrouble> {
    let settings = data_dir.join(SETTINGS_FILE);
    if matches!(settings.try_exists(), Ok(false)) {
        return Ok(None);
    }
    read_limited(&settings, MAX_SETTINGS)
        .and_then(|content| serde_json::from_slice::<Settings>(&content).ok())
        .map(|settings| Some(settings.folder))
        .ok_or(FolderTrouble::SettingsNotRead)
}

fn save_folder(data_dir: &Path, folder: &Path) -> io::Result<()> {
    let content = serde_json::to_vec(&Settings {
        folder: folder.into(),
    })?;
    let settings = data_dir.join(SETTINGS_FILE);
    let partial = partial_of(&settings);
    fs::write(&partial, content)?;
    rename_patiently(&partial, &settings)
}

/// The name of a file until all of it is written.
fn partial_of(file: &Path) -> PathBuf {
    let mut name = file.as_os_str().to_owned();
    name.push(PARTIAL);
    PathBuf::from(name)
}

/// The backups of a folder, each with its name. Other files are left alone.
pub fn backups_in(folder: &Path) -> Vec<(String, BackupName)> {
    let Ok(entries) = fs::read_dir(folder) else {
        return Vec::new();
    };
    entries
        .filter_map(|entry| entry.ok()?.file_name().into_string().ok())
        .filter_map(|name| parse_backup_name(&name).map(|parsed| (name, parsed)))
        .collect()
}

/// The copies this computer made, from the oldest. One of the future, from a day with the clock wrong, tells nothing about when the last copy was.
fn own_copies(copies: &Path, computer: &str, now: OffsetDateTime) -> Vec<(String, BackupName)> {
    let mut own: Vec<_> = backups_in(copies)
        .into_iter()
        .filter(|(_, name)| name.computer.as_deref() == Some(computer) && name.moment <= now)
        .collect();
    own.sort_by(|(one, _), (other, _)| one.cmp(other));
    own
}

fn status_of(chosen: &Path, subfolder: &str, computer: &str, now: OffsetDateTime) -> FolderStatus {
    let copies = copies_in(chosen, subfolder);
    FolderStatus {
        is_there: chosen.is_dir(),
        last_copy_at: own_copies(&copies, computer, now)
            .pop()
            .map(|(_, name)| name.taken_at),
        folder: copies,
    }
}

/// The day on the clock of the person: a copy of the evening is not of the next day.
fn local_day(moment: OffsetDateTime) -> Date {
    let offset = UtcOffset::local_offset_at(moment).unwrap_or(UtcOffset::UTC);
    moment.to_offset(offset).date()
}

/// What to delete from the copies, which come from the oldest: all but the last one of each of the latest days.
fn beyond_kept(own: &[(String, BackupName)], day_of: impl Fn(OffsetDateTime) -> Date) -> Vec<&str> {
    let mut days = Vec::new();
    let mut beyond = Vec::new();
    for (name, copy) in own.iter().rev() {
        let day = day_of(copy.moment);
        if days.contains(&day) || days.len() == KEPT_DAYS {
            beyond.push(name.as_str());
        } else {
            days.push(day);
        }
    }
    beyond
}

/// The copies of this computer that stopped halfway, as when it was turned off.
fn unfinished_copies(copies: &Path, computer: &str) -> io::Result<Vec<PathBuf>> {
    Ok(fs::read_dir(copies)?
        .filter_map(|entry| entry.ok().map(|entry| entry.path()))
        .filter(|path| {
            path.file_name()
                .and_then(|name| name.to_str()?.strip_suffix(PARTIAL))
                .and_then(parse_backup_name)
                .is_some_and(|name| name.computer.as_deref() == Some(computer))
        })
        .collect())
}

fn prune_copies(copies: &Path, computer: &str, now: OffsetDateTime) -> io::Result<()> {
    for name in beyond_kept(&own_copies(copies, computer, now), local_day) {
        fs::remove_file(copies.join(name))?;
    }
    for unfinished in unfinished_copies(copies, computer)? {
        fs::remove_file(unfinished)?;
    }
    Ok(())
}

pub async fn open(database: &Path) -> sqlx::Result<SqliteConnection> {
    SqliteConnectOptions::new()
        .filename(database)
        .create_if_missing(false)
        .pragma("trusted_schema", "OFF")
        .connect()
        .await
}

/// The last `VACUUM` matters: without it, the keys would stay in the free pages of the file.
async fn remove_keys(copy: &Path) -> sqlx::Result<()> {
    let mut connection = open(copy).await?;
    for statement in [
        "PRAGMA secure_delete = ON",
        "UPDATE account SET mcpEnabled = 0, mcpKey = '', tmdbToken = '', steamGridDbKey = ''",
        "VACUUM",
    ] {
        sqlx::query(statement).execute(&mut connection).await?;
    }
    connection.close().await
}

/// A whole copy of the library, without the keys, even while the app uses it.
async fn draw_copy(database: &Path, draft: &Path) -> sqlx::Result<()> {
    let mut connection = open(database).await?;
    sqlx::query("VACUUM INTO ?1")
        .bind(draft.to_string_lossy().into_owned())
        .execute(&mut connection)
        .await?;
    connection.close().await?;
    remove_keys(draft).await
}

/// The final name only shows up when the copy is complete, so the program of the cloud never sends half of it.
fn deliver(draft: &Path, copies: &Path, name: &str) -> io::Result<()> {
    fs::create_dir_all(copies)?;
    let copy = copies.join(name);
    let partial = partial_of(&copy);
    let delivered = fs::copy(draft, &partial)
        .and_then(|_| File::options().write(true).open(&partial)?.sync_all())
        .and_then(|()| rename_patiently(&partial, &copy));
    if delivered.is_err() {
        let _ = fs::remove_file(&partial);
    }
    delivered
}

async fn copy_library(
    data_dir: &Path,
    library: &LibraryFile,
    subfolder: &str,
    computer: &str,
    now: OffsetDateTime,
) -> Result<FolderStatus, FolderTrouble> {
    let chosen = chosen_folder(data_dir)?.ok_or(FolderTrouble::NotChosen)?;
    if !chosen.is_dir() {
        return Err(FolderTrouble::Missing);
    }
    let copies = copies_in(&chosen, subfolder);
    let not_copied = |error: &dyn std::fmt::Display| {
        log::error!("copy to the backup folder: {error}");
        FolderTrouble::NotCopied
    };

    let backups = data_dir.join(BACKUPS_DIR);
    fs::create_dir_all(&backups).map_err(|error| not_copied(&error))?;
    let draft = backups.join(DRAFT_FILE);
    let _ = fs::remove_file(&draft);
    // Only this part waits for a restore: the folder can be slow, and does not need the library.
    let alone = library.0.lock().await;
    let drawn = draw_copy(&data_dir.join(DATABASE_FILE), &draft)
        .await
        .map_err(|error| not_copied(&error));
    drop(alone);
    let delivered = drawn.and_then(|()| {
        deliver(&draft, &copies, &backup_name(Some(computer), now))
            .map_err(|error| not_copied(&error))
    });
    let _ = fs::remove_file(&draft);
    delivered?;

    if let Err(error) = prune_copies(&copies, computer, now) {
        log::warn!("old copies were not deleted: {error}");
    }
    Ok(status_of(&chosen, subfolder, computer, now))
}

/// The folder of the copies, when there is one chosen.
pub fn current_copies(app: &AppHandle) -> Option<PathBuf> {
    let chosen = chosen_folder(&data_dir(app).ok()?).ok()??;
    Some(copies_in(&chosen, subfolder(&app.config().identifier)))
}

#[tauri::command(async)]
pub fn backup_folder(app: AppHandle) -> Result<Option<FolderStatus>, FolderTrouble> {
    let dir = data_dir(&app).map_err(|_| FolderTrouble::SettingsNotRead)?;
    Ok(chosen_folder(&dir)?.map(|chosen| {
        status_of(
            &chosen,
            subfolder(&app.config().identifier),
            &computer_name(),
            OffsetDateTime::now_utc(),
        )
    }))
}

/// Asks for a folder. Nothing changes when the person gives up.
#[tauri::command(async)]
pub fn pick_backup_folder(
    app: AppHandle,
    window: WebviewWindow,
) -> Result<Option<FolderStatus>, FolderTrouble> {
    let owner = window.hwnd().map_err(|_| FolderTrouble::PickerNotOpened)?;
    let _com = Com::start();
    let picked = shell::pick_folder(HWND(owner.0)).map_err(|error| {
        log::error!("folder picker: {error}");
        FolderTrouble::PickerNotOpened
    })?;
    let Some(folder) = picked else {
        return Ok(None);
    };
    data_dir(&app)
        .map_err(io::Error::other)
        .and_then(|dir| save_folder(&dir, &folder))
        .map_err(|error| {
            log::error!("backup folder: {error}");
            FolderTrouble::NotSaved
        })?;
    backup_folder(app)
}

/// Stops the copies. The ones already made stay in the folder.
#[tauri::command(async)]
pub fn forget_backup_folder(app: AppHandle) -> Result<(), FolderTrouble> {
    let settings = data_dir(&app)
        .map_err(|_| FolderTrouble::NotSaved)?
        .join(SETTINGS_FILE);
    match fs::remove_file(settings) {
        Err(error) if error.kind() != io::ErrorKind::NotFound => Err(FolderTrouble::NotSaved),
        _ => Ok(()),
    }
}

#[tauri::command]
pub async fn copy_to_backup_folder(
    app: AppHandle,
    library: State<'_, LibraryFile>,
) -> Result<FolderStatus, FolderTrouble> {
    let dir = data_dir(&app).map_err(|_| FolderTrouble::NotCopied)?;
    copy_library(
        &dir,
        &library,
        subfolder(&app.config().identifier),
        &computer_name(),
        OffsetDateTime::now_utc(),
    )
    .await
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::{library, temp_dir, KEY};
    use time::Duration;

    const PLACE: &str = "Vee backups";

    fn now() -> OffsetDateTime {
        OffsetDateTime::from_unix_timestamp(1_798_542_791).unwrap()
    }

    #[test]
    fn keeps_the_names_of_computers_safe() {
        assert_eq!(computer_name_from("DESK-01"), "DESK-01");
        assert_eq!(computer_name_from("Zé/..\\PC"), "Z-----PC");
        assert_eq!(computer_name_from(""), "PC");
    }

    #[test]
    fn does_not_nest_the_folder_of_the_copies() {
        let chosen = Path::new(r"C:\Cloud");
        let copies = chosen.join(PLACE);
        assert_eq!(copies_in(chosen, PLACE), copies);
        assert_eq!(copies_in(&copies, PLACE), copies);
        assert_ne!(subfolder("com.vee.app"), subfolder("com.vee.app.dev"));
    }

    #[tokio::test]
    async fn copies_the_library_without_the_keys() {
        let dir = temp_dir("folder-copy");
        let cloud = temp_dir("folder-copy-cloud");
        library(&dir.join(DATABASE_FILE)).await;
        save_folder(&dir, &cloud).unwrap();

        let status = copy_library(&dir, &LibraryFile::default(), PLACE, "ONE", now())
            .await
            .unwrap();

        assert!(status.is_there);
        assert_eq!(
            status.last_copy_at.as_deref(),
            Some("2026-12-29T11:13:11.000Z")
        );
        let names: Vec<_> = fs::read_dir(cloud.join(PLACE))
            .unwrap()
            .map(|entry| entry.unwrap().file_name().into_string().unwrap())
            .collect();
        assert_eq!(names, ["vee-ONE-20261229-111311-000.db"]);
        let has_key = |file: &Path| {
            fs::read(file)
                .unwrap()
                .windows(KEY.len())
                .any(|bytes| bytes == KEY.as_bytes())
        };
        assert!(has_key(&dir.join(DATABASE_FILE)));
        assert!(!has_key(&cloud.join(PLACE).join(&names[0])));
        assert!(!dir.join(BACKUPS_DIR).join(DRAFT_FILE).exists());

        let mut copy = open(&cloud.join(PLACE).join(&names[0])).await.unwrap();
        let titles: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM items")
            .fetch_one(&mut copy)
            .await
            .unwrap();
        assert_eq!(titles, 2);
        copy.close().await.unwrap();
        fs::remove_dir_all(dir).unwrap();
        fs::remove_dir_all(cloud).unwrap();
    }

    #[test]
    fn keeps_the_last_copy_of_each_day() {
        let brazil = UtcOffset::from_hms(-3, 0, 0).unwrap();
        let named = |day: i64, hour: i64| {
            let midnight = now().to_offset(brazil).replace_time(time::Time::MIDNIGHT);
            let moment =
                (midnight - Duration::days(day) + Duration::hours(hour)).to_offset(UtcOffset::UTC);
            let name = backup_name(Some("ONE"), moment);
            let parsed = parse_backup_name(&name).unwrap();
            (name, parsed)
        };
        let mut own: Vec<_> = (1..=11).rev().map(|day| named(day, 22)).collect();
        own.extend([9, 10, 11].map(|hour| named(0, hour)));

        let beyond = beyond_kept(&own, |moment| moment.to_offset(brazil).date());

        let gone = [named(0, 10), named(0, 9), named(10, 22), named(11, 22)].map(|(name, _)| name);
        assert_eq!(beyond, gone);
    }

    #[tokio::test]
    async fn keeps_the_latest_copies_of_each_computer() {
        let dir = temp_dir("folder-prune");
        let cloud = temp_dir("folder-prune-cloud");
        library(&dir.join(DATABASE_FILE)).await;
        save_folder(&dir, &cloud).unwrap();
        fs::create_dir_all(cloud.join(PLACE)).unwrap();
        fs::write(cloud.join(PLACE).join("mine.db"), "").unwrap();
        fs::write(cloud.join(PLACE).join("vee-TWO-20200101-000000-000.db"), "").unwrap();
        for day in 1..=KEPT_DAYS as i64 {
            let name = backup_name(Some("ONE"), now() - Duration::days(day));
            fs::write(cloud.join(PLACE).join(name), "").unwrap();
        }

        copy_library(&dir, &LibraryFile::default(), PLACE, "ONE", now())
            .await
            .unwrap();

        let own = own_copies(&cloud.join(PLACE), "ONE", now());
        assert_eq!(own.len(), KEPT_DAYS);
        assert_eq!(own[0].1.taken_at, "2026-12-20T11:13:11.000Z");
        assert_eq!(own_copies(&cloud.join(PLACE), "TWO", now()).len(), 1);
        assert!(cloud.join(PLACE).join("mine.db").exists());
        fs::remove_dir_all(dir).unwrap();
        fs::remove_dir_all(cloud).unwrap();
    }

    #[tokio::test]
    async fn a_copy_of_the_future_does_not_hide_the_one_just_made() {
        let dir = temp_dir("folder-future");
        let cloud = temp_dir("folder-future-cloud");
        let copies = cloud.join(PLACE);
        library(&dir.join(DATABASE_FILE)).await;
        save_folder(&dir, &cloud).unwrap();
        fs::create_dir_all(&copies).unwrap();
        for day in 1..=KEPT_DAYS as i64 {
            let name = backup_name(Some("ONE"), now() + Duration::days(day));
            fs::write(copies.join(name), "").unwrap();
        }

        let status = copy_library(&dir, &LibraryFile::default(), PLACE, "ONE", now())
            .await
            .unwrap();

        assert_eq!(
            status.last_copy_at.as_deref(),
            Some("2026-12-29T11:13:11.000Z")
        );
        assert_eq!(backups_in(&copies).len(), KEPT_DAYS + 1);
        fs::remove_dir_all(dir).unwrap();
        fs::remove_dir_all(cloud).unwrap();
    }

    #[test]
    fn leaves_no_unfinished_copy() {
        let copies = temp_dir("folder-partial");
        let [own, other] = ["ONE", "TWO"].map(|computer| backup_name(Some(computer), now()));
        for name in [&own, &other] {
            fs::write(copies.join(format!("{name}{PARTIAL}")), "").unwrap();
        }
        fs::write(copies.join("mine.partial"), "").unwrap();

        prune_copies(&copies, "ONE", now()).unwrap();

        assert!(!copies.join(format!("{own}{PARTIAL}")).exists());
        assert!(copies.join(format!("{other}{PARTIAL}")).exists());
        assert!(copies.join("mine.partial").exists());

        let draft = copies.join("draft");
        fs::write(&draft, "library").unwrap();
        fs::create_dir_all(copies.join(&own)).unwrap();
        assert!(deliver(&draft, &copies, &own).is_err());
        assert!(!copies.join(format!("{own}{PARTIAL}")).exists());
        fs::remove_dir_all(copies).unwrap();
    }

    #[test]
    fn tells_a_choice_it_could_not_read_from_no_choice() {
        let dir = temp_dir("folder-settings");
        assert_eq!(chosen_folder(&dir), Ok(None));

        save_folder(&dir, Path::new(r"D:\Cloud")).unwrap();
        assert_eq!(chosen_folder(&dir), Ok(Some(r"D:\Cloud".into())));

        fs::write(dir.join(SETTINGS_FILE), "{").unwrap();
        assert_eq!(chosen_folder(&dir), Err(FolderTrouble::SettingsNotRead));
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn says_why_there_is_no_copy() {
        let dir = temp_dir("folder-missing");
        assert_eq!(
            copy_library(&dir, &LibraryFile::default(), PLACE, "ONE", now()).await,
            Err(FolderTrouble::NotChosen)
        );

        let gone = dir.join("gone");
        save_folder(&dir, &gone).unwrap();
        assert_eq!(
            copy_library(&dir, &LibraryFile::default(), PLACE, "ONE", now()).await,
            Err(FolderTrouble::Missing)
        );
        assert!(!gone.exists());
        assert!(!status_of(&gone, PLACE, "ONE", now()).is_there);

        fs::create_dir_all(&gone).unwrap();
        assert_eq!(
            copy_library(&dir, &LibraryFile::default(), PLACE, "ONE", now()).await,
            Err(FolderTrouble::NotCopied)
        );
        assert!(own_copies(&gone.join(PLACE), "ONE", now()).is_empty());
        fs::remove_dir_all(dir).unwrap();
    }
}
