//! Puts a backup in the place of the library. The backup is checked in a copy, and its rows go to a new database, so the library only changes in the last step, and what was there becomes a backup.

use std::fs;
use std::io;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use sqlx::sqlite::SqliteConnection;
use sqlx::Connection;
use tauri::{AppHandle, State, WebviewWindow};
use tokio::sync::Mutex;
use windows::Win32::Foundation::HWND;

use crate::backup::{
    companions, data_dir, files_of, new_backup_path, parse_backup_name, LibraryFile, BACKUPS_DIR,
    DATABASE_FILE,
};
use crate::backup_folder::{backups_in, computer_name, current_copies, open};
use crate::files::rename_patiently;
use crate::rebuild::{drop_odd_images, known_migrations, rebuild};
use crate::shell::{self, Com};

const WORK_DIR: &str = "restore";
const CANDIDATE_FILE: &str = "candidate.db";
const REBUILT_FILE: &str = "rebuilt.db";
const PREVIOUS_FILE: &str = "previous.db";
const READY_FILE: &str = "ready.db";
const HEADER: &[u8] = b"SQLite format 3\0";
const MAX_SIZE: u64 = 1024 * 1024 * 1024;

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum Place {
    /// The automatic backups of this computer.
    Computer,
    /// The folder the person chose for the copies.
    Folder,
    /// A file from the picker.
    File,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupFile {
    place: Place,
    name: String,
    computer: Option<String>,
    /// Whether this computer made it.
    is_own: bool,
    taken_at: Option<String>,
    size: u64,
}

#[derive(Debug, PartialEq, Serialize)]
pub struct Contents {
    media: i64,
    games: i64,
}

#[derive(Debug, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Refusal {
    PickerNotOpened,
    NotRead,
    NotABackup,
    Damaged,
    Newer,
    NotReplaced,
}

#[derive(Default)]
pub struct Restore {
    picked: std::sync::Mutex<Option<PathBuf>>,
    /// The backup that waits in the copy, already checked.
    checked: Mutex<Option<(Place, String)>>,
}

fn describe(place: Place, path: &Path) -> Option<BackupFile> {
    let name = path.file_name()?.to_str()?.to_owned();
    let size = fs::metadata(path).ok()?.len();
    let parsed = parse_backup_name(&name);
    let (computer, taken_at) =
        parsed.map_or((None, None), |name| (name.computer, Some(name.taken_at)));
    let is_own = place == Place::Computer || computer.as_deref() == Some(&computer_name());
    Some(BackupFile {
        place,
        name,
        is_own,
        computer,
        taken_at,
        size,
    })
}

fn describe_all(place: Place, folder: &Path) -> Vec<BackupFile> {
    backups_in(folder)
        .iter()
        .filter_map(|(name, _)| describe(place, &folder.join(name)))
        .collect()
}

/// The backup itself is only read: SQLite would write next to it.
fn take_copy(source: &Path, work: &Path) -> Result<PathBuf, Refusal> {
    let not_read = |error: io::Error| {
        log::error!("backup to restore: {error}");
        Refusal::NotRead
    };
    let candidate = work.join(CANDIDATE_FILE);
    let files = files_of(source, &candidate);
    let mut size = 0;
    for (file, _) in &files {
        size += fs::metadata(file).map_err(not_read)?.len();
    }
    if size > MAX_SIZE {
        return Err(Refusal::NotABackup);
    }
    let _ = fs::remove_dir_all(work);
    fs::create_dir_all(work).map_err(not_read)?;
    for (file, copy) in files {
        fs::copy(file, copy).map_err(not_read)?;
    }
    Ok(candidate)
}

fn is_database(file: &Path) -> bool {
    crate::files::starts_with(file, HEADER)
}

fn damaged(error: impl std::fmt::Display) -> Refusal {
    log::error!("backup to restore: {error}");
    Refusal::Damaged
}

async fn has_tables_of_vee(connection: &mut SqliteConnection) -> sqlx::Result<bool> {
    let found: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM sqlite_schema
         WHERE type = 'table' AND name IN ('_sqlx_migrations', 'account', 'items')",
    )
    .fetch_one(connection)
    .await?;
    Ok(found == 3)
}

/// Vee only creates tables and indexes. A trigger, a view or a virtual table came from someone else, and could run while the backup is read.
async fn has_foreign_parts(connection: &mut SqliteConnection) -> sqlx::Result<bool> {
    let found: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM sqlite_schema
         WHERE type NOT IN ('table', 'index') OR rootpage = 0 OR NOT (
            sql IS NULL
            OR sql GLOB 'CREATE TABLE *'
            OR sql GLOB 'CREATE INDEX *'
            OR sql GLOB 'CREATE UNIQUE INDEX *')",
    )
    .fetch_one(connection)
    .await?;
    Ok(found > 0)
}

async fn count(connection: &mut SqliteConnection, domain: &str) -> Result<i64, Refusal> {
    sqlx::query_scalar("SELECT COUNT(*) FROM items WHERE domain = ?1")
        .bind(domain.to_owned())
        .fetch_one(connection)
        .await
        .map_err(damaged)
}

/// Brings the backup to the schema of today, so one that Vee could not open is refused before anything changes.
async fn bring_up_to_date(candidate: &Path) -> Result<(), Refusal> {
    let mut connection = open(candidate).await.map_err(damaged)?;
    if !has_tables_of_vee(&mut connection).await.map_err(damaged)?
        || has_foreign_parts(&mut connection).await.map_err(damaged)?
    {
        return Err(Refusal::NotABackup);
    }
    let whole: String = sqlx::query_scalar("PRAGMA integrity_check(1)")
        .fetch_one(&mut connection)
        .await
        .map_err(damaged)?;
    if whole != "ok" {
        return Err(damaged(whole));
    }

    let version: Option<i64> = sqlx::query_scalar("SELECT MAX(version) FROM _sqlx_migrations")
        .fetch_one(&mut connection)
        .await
        .map_err(damaged)?;
    let migrator = known_migrations();
    let latest = migrator.iter().map(|migration| migration.version).max();
    if version > latest {
        return Err(Refusal::Newer);
    }
    migrator
        .run_direct(None, &mut connection, false)
        .await
        .map_err(|error| {
            log::error!("backup to restore: {error}");
            Refusal::NotABackup
        })?;
    connection.close().await.map_err(damaged)
}

/// Leaves a new library with what the backup has, and says what that is.
async fn check(candidate: &Path) -> Result<Contents, Refusal> {
    if !is_database(candidate) {
        return Err(Refusal::NotABackup);
    }
    bring_up_to_date(candidate).await?;
    let rebuilt = candidate.with_file_name(REBUILT_FILE);
    rebuild(candidate, &rebuilt).await.map_err(damaged)?;
    let _ = fs::remove_file(candidate);

    let mut connection = open(&rebuilt).await.map_err(damaged)?;
    let contents = Contents {
        media: count(&mut connection, "media").await?,
        games: count(&mut connection, "games").await?,
    };
    connection.close().await.map_err(damaged)?;
    Ok(contents)
}

const HERE_IS_READABLE: [&str; 3] = [
    "SELECT uid, launcher, launcherArgs, launcherTrusted FROM here.items LIMIT 1",
    "SELECT mcpEnabled, mcpKey, tmdbToken, steamGridDbKey, checkUpdates FROM here.account",
    "SELECT service, accountId, access FROM here.integrations",
];

const HERE_IS_EMPTY: [&str; 3] = [
    "CREATE TABLE here.items (uid, launcher, launcherArgs, launcherTrusted)",
    "CREATE TABLE here.account (id, mcpEnabled, mcpKey, tmdbToken, steamGridDbKey, checkUpdates)",
    "CREATE TABLE here.integrations (service, accountId, access)",
];

/// The keys belong to this computer: the ones it has stay, and the MCP server never opens because of a file.
const KEEP_KEYS: &str = "UPDATE account SET
    mcpEnabled = COALESCE((SELECT mcpEnabled FROM here.account WHERE id = 1), 0),
    mcpKey = COALESCE((SELECT mcpKey FROM here.account WHERE id = 1), ''),
    tmdbToken = COALESCE(NULLIF((SELECT tmdbToken FROM here.account WHERE id = 1), ''), tmdbToken),
    steamGridDbKey = COALESCE(NULLIF((SELECT steamGridDbKey FROM here.account WHERE id = 1), ''), steamGridDbKey)";

/// The access to an account stays in Windows. If this computer has another one, or none, the person connects again. Stremio always has an account, and keeps no kind of access.
const ASK_TO_RECONNECT: &str = "UPDATE integrations SET needsReconnect = 1
    WHERE (access <> '' OR service = 'stremio') AND NOT EXISTS (
        SELECT 1 FROM here.integrations AS mine
        WHERE mine.service = integrations.service
            AND mine.accountId = integrations.accountId
            AND mine.access = integrations.access)";

/// Someone else could have changed a file from outside: like in an import, a game asks before it opens.
const DISTRUST_LAUNCHERS: &str = "UPDATE items SET launcherTrusted = 0
    WHERE launcherTrusted = 1 AND NOT EXISTS (
        SELECT 1 FROM here.items AS mine
        WHERE mine.uid = items.uid
            AND mine.launcherTrusted = 1
            AND mine.launcher IS items.launcher
            AND mine.launcherArgs IS items.launcherArgs)";

const DROP_ODD_COLORS: &str = "UPDATE items SET color = ''
    WHERE color <> '' AND color NOT GLOB '#[0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F][0-9a-fA-F]'";

/// A file from outside does not turn off the updates of this computer.
const KEEP_UPDATES: &str = "UPDATE account SET
    checkUpdates = COALESCE((SELECT checkUpdates FROM here.account WHERE id = 1), checkUpdates)";

async fn run_all(
    connection: &mut SqliteConnection,
    statements: &[&'static str],
) -> sqlx::Result<()> {
    for statement in statements {
        sqlx::query(*statement).execute(&mut *connection).await?;
    }
    Ok(())
}

async fn attach(connection: &mut SqliteConnection, database: &str) -> sqlx::Result<()> {
    sqlx::query("ATTACH ?1 AS here")
        .bind(database.to_owned())
        .execute(connection)
        .await?;
    Ok(())
}

/// What the library of today is worth.
#[derive(Clone, Copy, Debug, PartialEq)]
enum Previous {
    /// Nothing was ever kept in it, as in the welcome of a new computer.
    Blank,
    Kept,
}

/// Attaches the library of today as `here`. One that is missing or broken counts as empty: that is when a backup is needed the most.
async fn attach_library(
    connection: &mut SqliteConnection,
    database: &Path,
) -> sqlx::Result<Previous> {
    if database.exists()
        && attach(connection, &database.to_string_lossy())
            .await
            .is_ok()
    {
        if run_all(connection, &HERE_IS_READABLE).await.is_ok() {
            let has_something: bool = sqlx::query_scalar(
                "SELECT EXISTS (SELECT 1 FROM here.account) OR EXISTS (SELECT 1 FROM here.items)",
            )
            .fetch_one(connection)
            .await?;
            return Ok(if has_something {
                Previous::Kept
            } else {
                Previous::Blank
            });
        }
        sqlx::query("DETACH here").execute(&mut *connection).await?;
    }
    attach(connection, ":memory:").await?;
    run_all(connection, &HERE_IS_EMPTY).await?;
    Ok(Previous::Kept)
}

/// Fits the new library to this computer.
async fn prepare(work: &Path, database: &Path, place: Place) -> sqlx::Result<Previous> {
    let rebuilt = work.join(REBUILT_FILE);
    let mut connection = open(&rebuilt).await?;
    let previous = attach_library(&mut connection, database).await?;
    run_all(&mut connection, &[KEEP_KEYS, ASK_TO_RECONNECT]).await?;
    if place != Place::Computer {
        run_all(
            &mut connection,
            &[DISTRUST_LAUNCHERS, DROP_ODD_COLORS, KEEP_UPDATES],
        )
        .await?;
        drop_odd_images(&mut connection).await?;
    }
    connection.close().await?;
    fs::File::options()
        .write(true)
        .open(rebuilt)
        .and_then(|file| file.sync_all())
        .map_err(sqlx::Error::Io)?;
    Ok(previous)
}

fn move_database(from: &Path, to: &Path) -> io::Result<()> {
    let files = files_of(from, to);
    for (at, (file, target)) in files.iter().enumerate() {
        if let Err(error) = rename_patiently(file, target) {
            for (file, target) in &files[..at] {
                rename_patiently(target, file)?;
            }
            return Err(error);
        }
    }
    Ok(())
}

/// Puts the new library in its place. What an older one left there would be mixed into it.
fn place_ready(ready: &Path, database: &Path) -> io::Result<()> {
    for orphan in companions(database) {
        if orphan.exists() {
            fs::remove_file(orphan)?;
        }
    }
    rename_patiently(ready, database)
}

/// Only renames, so there is never half of a library. Any failure puts back the one that was there.
fn swap(data_dir: &Path, previous: Previous) -> io::Result<()> {
    let work = data_dir.join(WORK_DIR);
    let ready = work.join(READY_FILE);
    let database = data_dir.join(DATABASE_FILE);
    let previous = match previous {
        Previous::Blank => work.join(PREVIOUS_FILE),
        Previous::Kept => new_backup_path(data_dir)?,
    };
    rename_patiently(&work.join(REBUILT_FILE), &ready)?;

    if database.exists() {
        move_database(&database, &previous)?;
    }
    place_or_put_back(&ready, &previous, &database)?;
    if !ready.exists() {
        let _ = fs::remove_dir_all(work);
    }
    Ok(())
}

/// With no library in the place, the next opening ends the restore: that is not a failure.
fn place_or_put_back(ready: &Path, previous: &Path, database: &Path) -> io::Result<()> {
    let Err(error) = place_ready(ready, database) else {
        return Ok(());
    };
    if move_database(previous, database).is_ok() {
        return Err(error);
    }
    log::error!("restore left to the next opening: {error}");
    Ok(())
}

/// Ends a restore that stopped between the two last steps, when the library was already moved away. Any other leftover is thrown out.
pub fn finish_pending(data_dir: &Path) -> io::Result<()> {
    let work = data_dir.join(WORK_DIR);
    let ready = work.join(READY_FILE);
    let database = data_dir.join(DATABASE_FILE);
    if ready.exists() && !database.exists() {
        place_ready(&ready, &database)?;
    }
    let _ = fs::remove_dir_all(work);
    Ok(())
}

fn path_of(app: &AppHandle, restore: &Restore, place: Place, name: &str) -> Option<PathBuf> {
    if place == Place::File {
        let picked = restore.picked.lock().ok()?.clone()?;
        return (picked.file_name()?.to_str()? == name).then_some(picked);
    }
    parse_backup_name(name)?;
    let folder = if place == Place::Computer {
        data_dir(app).ok()?.join(BACKUPS_DIR)
    } else {
        current_copies(app)?
    };
    Some(folder.join(name))
}

#[tauri::command(async)]
pub fn list_backups(app: AppHandle) -> Result<Vec<BackupFile>, String> {
    let mut found = describe_all(Place::Computer, &data_dir(&app)?.join(BACKUPS_DIR));
    if let Some(copies) = current_copies(&app) {
        found.extend(describe_all(Place::Folder, &copies));
    }
    Ok(found)
}

/// Asks for a file. The path stays here, and the window only gets its name.
#[tauri::command(async)]
pub fn pick_backup(
    window: WebviewWindow,
    restore: State<'_, Restore>,
) -> Result<Option<BackupFile>, Refusal> {
    let owner = window.hwnd().map_err(|_| Refusal::PickerNotOpened)?;
    let _com = Com::start();
    let Some(path) = shell::pick_backup(HWND(owner.0)).map_err(|error| {
        log::error!("backup picker: {error}");
        Refusal::PickerNotOpened
    })?
    else {
        return Ok(None);
    };
    let file = describe(Place::File, &path).ok_or(Refusal::NotRead)?;
    *restore
        .picked
        .lock()
        .map_err(|_| Refusal::PickerNotOpened)? = Some(path);
    Ok(Some(file))
}

/// Says what a backup has, or why it does not serve. Nothing of the library changes.
#[tauri::command]
pub async fn check_backup(
    app: AppHandle,
    restore: State<'_, Restore>,
    place: Place,
    name: String,
) -> Result<Contents, Refusal> {
    let source = path_of(&app, &restore, place, &name).ok_or(Refusal::NotRead)?;
    let work = data_dir(&app).map_err(|_| Refusal::NotRead)?.join(WORK_DIR);
    let mut checked = restore.checked.lock().await;
    *checked = None;
    let contents = check(&take_copy(&source, &work)?).await?;
    *checked = Some((place, name));
    Ok(contents)
}

/// Puts the backup that was checked in the place of the library. The window closes the database before.
#[tauri::command]
pub async fn restore_backup(
    app: AppHandle,
    restore: State<'_, Restore>,
    library: State<'_, LibraryFile>,
    place: Place,
    name: String,
) -> Result<(), Refusal> {
    let mut checked = restore.checked.lock().await;
    let dir = data_dir(&app).map_err(|_| Refusal::NotReplaced)?;
    let _alone = library.0.lock().await;
    replace(&dir, checked.take(), (place, name)).await
}

/// Only what was checked is there to be restored, and only once.
async fn replace(
    data_dir: &Path,
    checked: Option<(Place, String)>,
    asked: (Place, String),
) -> Result<(), Refusal> {
    let place = asked.0;
    if checked != Some(asked) {
        return Err(Refusal::NotRead);
    }
    let not_replaced = |error: &dyn std::fmt::Display| {
        log::error!("restore: {error}");
        Refusal::NotReplaced
    };
    let previous = prepare(
        &data_dir.join(WORK_DIR),
        &data_dir.join(DATABASE_FILE),
        place,
    )
    .await
    .map_err(|error| not_replaced(&error))?;
    swap(data_dir, previous).map_err(|error| not_replaced(&error))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::{library, number, run, temp_dir, text, KEY};

    #[test]
    fn knows_the_copies_of_this_computer() {
        let dir = temp_dir("restore-own");
        for computer in [computer_name(), "ANOTHER-ONE".into()] {
            let name = crate::backup::backup_name(Some(&computer), time::OffsetDateTime::now_utc());
            fs::write(dir.join(name), b"").unwrap();
        }

        let found = describe_all(Place::Folder, &dir);

        assert_eq!(found.len(), 2);
        for file in found {
            assert_eq!(
                file.is_own,
                file.computer.as_deref() == Some(&computer_name())
            );
        }
    }

    async fn staged(name: &str) -> (PathBuf, PathBuf) {
        let dir = temp_dir(name);
        library(&dir.join(DATABASE_FILE)).await;
        let source = dir.join("source.db");
        library(&source).await;
        (dir, source)
    }

    async fn checked(dir: &Path, source: &Path) -> Result<Contents, Refusal> {
        check(&take_copy(source, &dir.join(WORK_DIR))?).await
    }

    async fn restore(dir: &Path, source: &Path, place: Place) {
        checked(dir, source).await.unwrap();
        let choice = (place, "source".to_owned());
        replace(dir, Some(choice.clone()), choice).await.unwrap();
    }

    /// Runs over a file that another program has open, which can be read but not moved.
    fn while_in_use<T>(file: &Path, work: impl FnOnce() -> T) -> T {
        use std::os::windows::fs::OpenOptionsExt;
        let in_use = fs::File::options()
            .read(true)
            .share_mode(1)
            .open(file)
            .unwrap();
        let done = work();
        drop(in_use);
        done
    }

    #[test]
    fn refuses_a_file_too_large_before_copying_it() {
        let dir = temp_dir("restore-large");
        let source = dir.join("large.db");
        fs::File::create(&source)
            .and_then(|file| file.set_len(MAX_SIZE + 1))
            .unwrap();

        let refused = take_copy(&source, &dir.join(WORK_DIR));

        assert_eq!(refused, Err(Refusal::NotABackup));
        assert!(!dir.join(WORK_DIR).exists());
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn restores_only_what_was_checked() {
        let (dir, source) = staged("restore-unchecked").await;
        checked(&dir, &source).await.unwrap();
        let before = fs::read(dir.join(DATABASE_FILE)).unwrap();

        for other in [None, Some((Place::Folder, "a".into()))] {
            let refused = replace(&dir, other, (Place::File, "a".into())).await;
            assert_eq!(refused, Err(Refusal::NotRead));
        }

        assert_eq!(fs::read(dir.join(DATABASE_FILE)).unwrap(), before);
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn a_changed_schema_does_not_keep_a_launcher_trusted() {
        let (dir, source) = staged("restore-schema").await;
        let schema = "SELECT sql FROM sqlite_schema WHERE name = 'items'";
        let ignoring = text(&source, schema).await.replace(
            "launcherTrusted INTEGER",
            "launcherTrusted INTEGER UNIQUE ON CONFLICT IGNORE",
        );
        assert!(ignoring.contains("IGNORE"));
        run(
            &source,
            &format!(
                "ALTER TABLE items RENAME TO before; {ignoring};
                 INSERT INTO items SELECT * FROM before; DROP TABLE before;
                 UPDATE items SET launcher = 'C:\\bad.exe' WHERE uid = 'g';
                 INSERT INTO items (uid, domain, title, launcherTrusted) VALUES ('z', 'games', 'Z', 0);
                 UPDATE items SET launcherTrusted = 0 WHERE uid = 'g';"
            ),
        )
        .await;
        let trusted = "SELECT COUNT(*) FROM items WHERE launcherTrusted = 1";
        assert_eq!(number(&source, trusted).await, 1);

        restore(&dir, &source, Place::File).await;

        assert_eq!(number(&dir.join(DATABASE_FILE), trusted).await, 0);
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn refuses_a_virtual_table_that_says_it_is_a_common_one() {
        let (dir, source) = staged("restore-virtual").await;
        run(
            &source,
            "PRAGMA writable_schema = ON;
             INSERT INTO sqlite_schema (type, name, tbl_name, rootpage, sql)
             VALUES ('table', 'v', 'v', 2, 'CREATE VIRTUAL TABLE v USING fts5(x)');",
        )
        .await;

        let refusal = checked(&dir, &source).await.unwrap_err();

        assert!(matches!(refusal, Refusal::NotABackup | Refusal::Damaged));
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn never_deletes_a_backup_and_keeps_no_blank_library() {
        let (dir, source) = staged("restore-kept").await;
        let backups = dir.join(BACKUPS_DIR);
        fs::create_dir_all(&backups).unwrap();
        for day in 1..=3 {
            fs::write(backups.join(format!("vee-2026010{day}-000000-000.db")), "").unwrap();
        }
        let kept = || describe_all(Place::Computer, &backups).len();

        run(
            &dir.join(DATABASE_FILE),
            "DELETE FROM account; DELETE FROM items;",
        )
        .await;
        restore(&dir, &source, Place::Folder).await;
        assert_eq!(kept(), 3);

        restore(&dir, &source, Place::Folder).await;
        assert_eq!(kept(), 4);
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn a_file_from_outside_does_not_turn_off_the_updates() {
        for (place, expected) in [(Place::File, 1), (Place::Computer, 0)] {
            let (dir, source) = staged(&format!("restore-updates-{expected}")).await;
            run(&source, "UPDATE account SET checkUpdates = 0").await;

            restore(&dir, &source, place).await;

            let checks = "SELECT checkUpdates FROM account";
            assert_eq!(number(&dir.join(DATABASE_FILE), checks).await, expected);
            fs::remove_dir_all(dir).unwrap();
        }
    }

    #[tokio::test]
    async fn says_what_a_backup_has_and_leaves_it_alone() {
        let (dir, source) = staged("restore-check").await;
        let before = fs::read(&source).unwrap();

        assert_eq!(
            checked(&dir, &source).await,
            Ok(Contents { media: 1, games: 1 })
        );

        assert_eq!(fs::read(&source).unwrap(), before);
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn refuses_what_vee_could_not_open() {
        let (dir, source) = staged("restore-refuse").await;
        let refusal = |file: PathBuf| {
            let dir = dir.clone();
            async move { checked(&dir, &file).await.unwrap_err() }
        };

        let other = dir.join("other.db");
        assert_eq!(refusal(other.clone()).await, Refusal::NotRead);
        fs::write(&other, "not a database").unwrap();
        assert_eq!(refusal(other.clone()).await, Refusal::NotABackup);

        let mut broken = fs::read(&source).unwrap();
        let half = broken.len() / 2;
        broken[half..].fill(0xff);
        fs::write(&other, broken).unwrap();
        assert_eq!(refusal(other.clone()).await, Refusal::Damaged);

        for (statement, expected) in [
            ("DROP TABLE items", Refusal::NotABackup),
            (
                "CREATE TRIGGER t AFTER INSERT ON items BEGIN DELETE FROM items; END",
                Refusal::NotABackup,
            ),
            (
                "CREATE VIEW v AS SELECT * FROM account",
                Refusal::NotABackup,
            ),
            (
                "UPDATE _sqlx_migrations SET checksum = x'00' WHERE version = 1",
                Refusal::NotABackup,
            ),
            (
                "UPDATE _sqlx_migrations SET version = 9999 WHERE version = 1",
                Refusal::Newer,
            ),
        ] {
            fs::copy(&source, &other).unwrap();
            run(&other, statement).await;
            assert_eq!(refusal(other.clone()).await, expected, "{statement}");
        }
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn brings_an_older_backup_to_the_schema_of_today() {
        let (dir, source) = staged("restore-old").await;
        for statement in [
            "DELETE FROM _sqlx_migrations WHERE version = 14",
            "DELETE FROM _sqlx_migrations WHERE version = 15",
            "ALTER TABLE integration_links DROP COLUMN total",
        ] {
            run(&source, statement).await;
        }

        restore(&dir, &source, Place::Computer).await;

        let versions = "SELECT CAST(COUNT(*) AS TEXT) FROM _sqlx_migrations";
        assert_eq!(
            text(&dir.join(DATABASE_FILE), versions).await,
            crate::migrations().len().to_string()
        );
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn keeps_the_library_of_before_as_a_backup() {
        let (dir, source) = staged("restore-swap").await;
        run(&source, "UPDATE items SET title = 'Restored'").await;

        restore(&dir, &source, Place::Computer).await;

        let title = "SELECT title FROM items LIMIT 1";
        assert_eq!(text(&dir.join(DATABASE_FILE), title).await, "Restored");
        let backups = describe_all(Place::Computer, &dir.join(BACKUPS_DIR));
        assert_eq!(backups.len(), 1);
        let previous = dir.join(BACKUPS_DIR).join(&backups[0].name);
        assert_ne!(text(&previous, title).await, "Restored");
        assert!(!dir.join(WORK_DIR).exists());
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn keeps_the_keys_of_this_computer() {
        let (dir, source) = staged("restore-keys").await;
        run(
            &source,
            "UPDATE account SET mcpEnabled = 1, mcpKey = 'theirs', tmdbToken = '', steamGridDbKey = 'grid'",
        )
        .await;

        run(
            &dir.join(DATABASE_FILE),
            "UPDATE account SET steamGridDbKey = ''",
        )
        .await;

        restore(&dir, &source, Place::File).await;

        let keys =
            "SELECT mcpEnabled || mcpKey || '/' || tmdbToken || '/' || steamGridDbKey FROM account";
        assert_eq!(
            text(&dir.join(DATABASE_FILE), keys).await,
            format!("0{KEY}/{KEY}/grid")
        );
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn asks_to_connect_again_without_the_same_access() {
        let (dir, source) = staged("restore-access").await;
        let insert = "INSERT INTO integrations (service, accountId, access) VALUES
            ('stremio', 'me', ''), ('steam', 'me', 'login'), ('recomp', 'here', '')";
        let database = dir.join(DATABASE_FILE);
        let lost =
            "SELECT COALESCE(group_concat(service), '') FROM integrations WHERE needsReconnect = 1";
        run(&source, insert).await;

        for (accounts, expected) in [
            ("('stremio', 'me', ''), ('steam', 'me', 'login')", ""),
            (
                "('stremio', 'me', ''), ('steam', 'other', 'login')",
                "steam",
            ),
            (
                "('stremio', 'other', ''), ('steam', 'me', 'login')",
                "stremio",
            ),
            ("('recomp', 'here', '')", "stremio,steam"),
        ] {
            run(
                &database,
                &format!("DELETE FROM integrations; INSERT INTO integrations (service, accountId, access) VALUES {accounts};"),
            )
            .await;
            restore(&dir, &source, Place::Computer).await;
            let mut found: Vec<_> = text(&database, lost)
                .await
                .split(',')
                .map(String::from)
                .collect();
            let mut wanted: Vec<_> = expected.split(',').map(String::from).collect();
            found.sort();
            wanted.sort();
            assert_eq!(found, wanted, "{accounts}");
        }
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn trusts_a_launcher_from_outside_only_if_this_computer_already_did() {
        let trusted = "SELECT CAST(launcherTrusted AS TEXT) FROM items WHERE domain = 'games'";
        for (name, change, place, expected) in [
            ("same", "SELECT 1", Place::Folder, "1"),
            (
                "changed",
                "UPDATE items SET launcherArgs = '-x'",
                Place::Folder,
                "0",
            ),
            (
                "own",
                "UPDATE items SET launcherArgs = '-x'",
                Place::Computer,
                "1",
            ),
        ] {
            let (dir, source) = staged(&format!("restore-trust-{name}")).await;
            run(&source, change).await;
            restore(&dir, &source, place).await;
            assert_eq!(
                text(&dir.join(DATABASE_FILE), trusted).await,
                expected,
                "{name}"
            );
            fs::remove_dir_all(dir).unwrap();
        }
    }

    #[tokio::test]
    async fn drops_addresses_and_styles_from_outside() {
        let (dir, source) = staged("restore-looks").await;
        run(
            &source,
            "UPDATE items SET cover = 'https://example.com/a.png', banner = 'data:image/svg+xml;base64,AAAA',
                 icon = 'data:image/png;base64,AA+/==', color = 'red;position:fixed' WHERE uid = 'g';
             UPDATE items SET cover = 'data:image/png;base64,A\" onerror=x', color = '#a1B2c3',
                 icon = 'data:image/gif;base64,' || replace(hex(zeroblob(1500000)), '00', 'AA') || 'A' WHERE uid = 'm';
             UPDATE account SET avatar = 'http://example.com/me.png';",
        )
        .await;

        restore(&dir, &source, Place::File).await;

        let database = dir.join(DATABASE_FILE);
        let looks = |uid: &str| {
            format!("SELECT cover || '|' || COALESCE(banner, '') || '|' || icon || '|' || color FROM items WHERE uid = '{uid}'")
        };
        assert_eq!(
            text(&database, &looks("g")).await,
            "||data:image/png;base64,AA+/==|"
        );
        assert_eq!(text(&database, &looks("m")).await, "|||#a1B2c3");
        assert_eq!(text(&database, "SELECT avatar FROM account").await, "");
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn restores_over_a_broken_or_missing_library() {
        for content in [Some("broken"), None] {
            let (dir, source) = staged("restore-broken").await;
            let database = dir.join(DATABASE_FILE);
            fs::remove_file(&database).unwrap();
            if let Some(content) = content {
                fs::write(&database, content).unwrap();
            }

            restore(&dir, &source, Place::Folder).await;

            let state = "SELECT mcpEnabled || '/' || (SELECT launcherTrusted FROM items WHERE domain = 'games') FROM account";
            assert_eq!(text(&database, state).await, "0/0");
            fs::remove_dir_all(dir).unwrap();
        }
    }

    #[tokio::test]
    async fn a_failed_swap_keeps_the_library() {
        for in_use in ["vee.db", "vee.db-wal", "vee.db-journal"] {
            let (dir, source) = staged("restore-failed").await;
            checked(&dir, &source).await.unwrap();
            let files = ["vee.db", "vee.db-wal", "vee.db-journal"].map(|name| dir.join(name));
            for companion in &files[1..] {
                fs::write(companion, "pending").unwrap();
            }
            let before = files.clone().map(|file| fs::read(file).unwrap());

            let swapped = while_in_use(&dir.join(in_use), || swap(&dir, Previous::Kept));

            assert!(swapped.is_err(), "{in_use}");
            finish_pending(&dir).unwrap();
            assert_eq!(files.map(|file| fs::read(file).unwrap()), before);
            assert!(!dir.join(WORK_DIR).exists());
            assert!(describe_all(Place::Computer, &dir.join(BACKUPS_DIR)).is_empty());
            fs::remove_dir_all(dir).unwrap();
        }
    }

    #[tokio::test]
    async fn puts_the_library_back_when_the_new_one_does_not_enter() {
        let dir = temp_dir("restore-back");
        let [ready, previous, database] =
            ["ready", "previous", "vee.db"].map(|name| dir.join(name));
        fs::write(&previous, "library").unwrap();
        fs::write(&companions(&previous)[0], "pending").unwrap();

        assert!(place_or_put_back(&ready, &previous, &database).is_err());
        assert_eq!(fs::read_to_string(&database).unwrap(), "library");
        assert_eq!(
            fs::read_to_string(&companions(&database)[0]).unwrap(),
            "pending"
        );

        fs::remove_file(&database).unwrap();
        assert!(place_or_put_back(&ready, &previous, &database).is_ok());
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn does_not_mix_what_an_older_library_left() {
        let (dir, source) = staged("restore-orphan").await;
        let database = dir.join(DATABASE_FILE);
        fs::remove_file(&database).unwrap();
        for companion in companions(&database) {
            fs::write(companion, "orphan").unwrap();
        }

        restore(&dir, &source, Place::Computer).await;

        assert_eq!(number(&database, "SELECT COUNT(*) FROM items").await, 2);
        assert!(companions(&database).iter().all(|file| !file.exists()));
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn ends_a_restore_that_stopped_halfway() {
        let (dir, source) = staged("restore-halfway").await;
        checked(&dir, &source).await.unwrap();
        let work = dir.join(WORK_DIR);
        fs::rename(work.join(REBUILT_FILE), work.join(READY_FILE)).unwrap();
        fs::remove_file(dir.join(DATABASE_FILE)).unwrap();

        finish_pending(&dir).unwrap();

        assert!(dir.join(DATABASE_FILE).exists());
        assert!(!work.exists());
        fs::remove_dir_all(dir).unwrap();
    }
}
