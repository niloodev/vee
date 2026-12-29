use std::fs;
use std::io;
use std::path::{Path, PathBuf};

use serde::Serialize;
use tauri::{AppHandle, Manager, State};
use time::{Date, OffsetDateTime, Time};

use crate::restore;

pub const DATABASE_FILE: &str = "vee.db";
pub const BACKUPS_DIR: &str = "backups";
const SCHEMA_FILE: &str = "schema-version";
const KEPT_BACKUPS: usize = 3;

#[derive(Serialize)]
pub struct StorageInfo {
    database: PathBuf,
    backups: PathBuf,
}

/// A copy kept in a folder that other computers may use too says which one made it.
pub fn backup_name(computer: Option<&str>, now: OffsetDateTime) -> String {
    let computer = computer.map(|name| format!("{name}-")).unwrap_or_default();
    format!(
        "vee-{computer}{:04}{:02}{:02}-{:02}{:02}{:02}-{:03}.db",
        now.year(),
        u8::from(now.month()),
        now.day(),
        now.hour(),
        now.minute(),
        now.second(),
        now.millisecond()
    )
}

/// Who made a backup and when, read from its name. Nothing for any other file.
pub struct BackupName {
    pub computer: Option<String>,
    pub taken_at: String,
    pub moment: OffsetDateTime,
}

fn digits(text: &str, length: usize) -> Option<&str> {
    (text.len() == length && text.bytes().all(|byte| byte.is_ascii_digit())).then_some(text)
}

fn is_computer_name(name: &str) -> bool {
    !name.is_empty()
        && name
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || byte == b'-')
}

fn moment_of(day: &str, time: &str) -> Option<OffsetDateTime> {
    let month = day[4..6].parse::<u8>().ok()?.try_into().ok()?;
    let date = Date::from_calendar_date(day[..4].parse().ok()?, month, day[6..].parse().ok()?);
    let hour = Time::from_hms(
        time[..2].parse().ok()?,
        time[2..4].parse().ok()?,
        time[4..].parse().ok()?,
    );
    Some(OffsetDateTime::new_utc(date.ok()?, hour.ok()?))
}

pub fn parse_backup_name(name: &str) -> Option<BackupName> {
    let mut parts = name
        .strip_prefix("vee-")?
        .strip_suffix(".db")?
        .rsplitn(4, '-');
    let millis = digits(parts.next()?, 3)?;
    let time = digits(parts.next()?, 6)?;
    let day = digits(parts.next()?, 8)?;
    let computer = parts.next();
    if !computer.is_none_or(is_computer_name) {
        return None;
    }
    let moment = moment_of(day, time)?;
    Some(BackupName {
        computer: computer.map(Into::into),
        taken_at: format!(
            "{}-{}-{}T{}:{}:{}.{millis}Z",
            &day[..4],
            &day[4..6],
            &day[6..],
            &time[..2],
            &time[2..4],
            &time[4..]
        ),
        moment,
    })
}

pub fn new_backup_path(data_dir: &Path) -> io::Result<PathBuf> {
    let backups = data_dir.join(BACKUPS_DIR);
    fs::create_dir_all(&backups)?;
    Ok(backups.join(backup_name(None, OffsetDateTime::now_utc())))
}

/// What SQLite leaves next to a database that was not closed. They belong to it: next to another database, they would change it.
pub fn companions(database: &Path) -> [PathBuf; 2] {
    ["-wal", "-journal"].map(|ending| {
        let mut name = database.as_os_str().to_owned();
        name.push(ending);
        PathBuf::from(name)
    })
}

/// A database and the companions it has, each with the name it takes in the target.
pub fn files_of(database: &Path, target: &Path) -> Vec<(PathBuf, PathBuf)> {
    let mut files = vec![(database.to_owned(), target.to_owned())];
    files.extend(
        companions(database)
            .into_iter()
            .zip(companions(target))
            .filter(|(companion, _)| companion.exists()),
    );
    files
}

pub fn prune(data_dir: &Path) -> io::Result<()> {
    let mut backups: Vec<PathBuf> = fs::read_dir(data_dir.join(BACKUPS_DIR))?
        .filter_map(|entry| entry.ok().map(|entry| entry.path()))
        .filter(|path| {
            path.file_name()
                .and_then(|name| name.to_str())
                .is_some_and(|name| name.starts_with("vee-") && name.ends_with(".db"))
        })
        .collect();
    backups.sort();
    let excess = backups.len().saturating_sub(KEPT_BACKUPS);
    for backup in &backups[..excess] {
        for (file, _) in files_of(backup, backup) {
            fs::remove_file(file)?;
        }
    }
    Ok(())
}

/// Copies the database the first time the app runs with a new schema.
/// It has to run before the first connection, so the files are not changing.
/// After that the marker is up to date and it does nothing.
fn before_migrations(data_dir: &Path, schema_version: i64) -> io::Result<()> {
    let marker = data_dir.join(BACKUPS_DIR).join(SCHEMA_FILE);
    let current = schema_version.to_string();
    if fs::read_to_string(&marker).is_ok_and(|stored| stored == current) {
        return Ok(());
    }

    let target = new_backup_path(data_dir)?;
    let database = data_dir.join(DATABASE_FILE);
    if database.exists() {
        for (file, copy) in files_of(&database, &target) {
            fs::copy(file, copy)?;
        }
        prune(data_dir)?;
    }
    fs::write(marker, current)
}

pub fn data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_config_dir()
        .map_err(|error| error.to_string())
}

pub struct SchemaVersion(pub i64);

/// Held by who reads the file of the library, or changes it for another, without the connection of the window.
#[derive(Default)]
pub struct LibraryFile(pub tokio::sync::Mutex<()>);

/// Called by the window before it opens the database. If the copy fails, the database stays closed.
#[tauri::command]
pub fn prepare_database(app: AppHandle, schema: State<'_, SchemaVersion>) -> Result<(), String> {
    let dir = data_dir(&app)?;
    restore::finish_pending(&dir)
        .and_then(|()| before_migrations(&dir, schema.0))
        .map_err(|error| error.to_string())
}

#[tauri::command]
pub fn storage_info(app: AppHandle) -> Result<StorageInfo, String> {
    let dir = data_dir(&app)?;
    Ok(StorageInfo {
        database: dir.join(DATABASE_FILE),
        backups: dir.join(BACKUPS_DIR),
    })
}

#[tauri::command]
pub fn new_backup(app: AppHandle) -> Result<PathBuf, String> {
    new_backup_path(&data_dir(&app)?).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn prune_backups(app: AppHandle) -> Result<(), String> {
    prune(&data_dir(&app)?).map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::temp_dir;

    fn databases(dir: &Path) -> Vec<String> {
        let mut names: Vec<String> = fs::read_dir(dir.join(BACKUPS_DIR))
            .unwrap()
            .map(|entry| entry.unwrap().file_name().into_string().unwrap())
            .filter(|name| name.ends_with(".db"))
            .collect();
        names.sort();
        names
    }

    #[test]
    fn copies_the_database_once_per_schema() {
        let dir = temp_dir("schema");
        fs::write(dir.join(DATABASE_FILE), "data").unwrap();
        fs::write(dir.join("vee.db-wal"), "pending").unwrap();

        before_migrations(&dir, 5).unwrap();
        before_migrations(&dir, 5).unwrap();

        let names = databases(&dir);
        assert_eq!(names.len(), 1);
        let copy = dir.join(BACKUPS_DIR).join(&names[0]);
        assert_eq!(fs::read_to_string(&copy).unwrap(), "data");
        assert_eq!(
            fs::read_to_string(&companions(&copy)[0]).unwrap(),
            "pending"
        );
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn reads_back_the_names_it_gives() {
        let now = OffsetDateTime::from_unix_timestamp(1_798_542_791).unwrap();
        for computer in [None, Some("DESK-01")] {
            let name = parse_backup_name(&backup_name(computer, now)).unwrap();
            assert_eq!(name.computer.as_deref(), computer);
            assert_eq!(name.taken_at, "2026-12-29T11:13:11.000Z");
        }
        for other in [
            "vee.db",
            "mine.db",
            "vee-20261229-031311-173.db-wal",
            "vee-20261229-031311.db",
            "vee-..\\PC-20261229-031311-173.db",
            "vee--20261229-031311-173.db",
        ] {
            assert!(parse_backup_name(other).is_none(), "{other}");
        }
    }

    #[test]
    fn a_first_run_has_nothing_to_copy() {
        let dir = temp_dir("first-run");

        before_migrations(&dir, 5).unwrap();

        assert!(databases(&dir).is_empty());
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn keeps_only_the_latest_backups_and_leaves_other_files_alone() {
        let dir = temp_dir("prune");
        let backups = dir.join(BACKUPS_DIR);
        fs::create_dir_all(&backups).unwrap();
        for day in 1..=5 {
            let name = format!("vee-2026010{day}-000000-000.db");
            fs::write(backups.join(&name), "").unwrap();
            fs::write(backups.join(format!("{name}-wal")), "").unwrap();
        }
        fs::write(backups.join("mine.db"), "").unwrap();

        prune(&dir).unwrap();

        assert_eq!(
            databases(&dir),
            [
                "mine.db",
                "vee-20260103-000000-000.db",
                "vee-20260104-000000-000.db",
                "vee-20260105-000000-000.db"
            ]
        );
        assert!(!backups.join("vee-20260101-000000-000.db-wal").exists());
        fs::remove_dir_all(dir).unwrap();
    }
}
