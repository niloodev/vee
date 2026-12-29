//! What the tests of the backups share.

use std::fs;
use std::path::{Path, PathBuf};

use sqlx::sqlite::SqliteConnectOptions;
use sqlx::{AssertSqlSafe, ConnectOptions, Connection};

/// Stands for every key of an account, to be looked for in the files.
pub const KEY: &str = "a-key-that-stays-here";

pub fn temp_dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("vee-test-{name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&dir);
    fs::create_dir_all(&dir).unwrap();
    dir
}

pub async fn run(database: &Path, statement: &str) {
    let mut connection = SqliteConnectOptions::new()
        .filename(database)
        .connect()
        .await
        .unwrap();
    sqlx::raw_sql(AssertSqlSafe(statement.to_owned()))
        .execute(&mut connection)
        .await
        .unwrap();
    connection.close().await.unwrap();
}

pub async fn text(database: &Path, query: &str) -> String {
    let mut connection = crate::backup_folder::open(database).await.unwrap();
    let value = sqlx::query_scalar(AssertSqlSafe(query.to_owned()))
        .fetch_one(&mut connection)
        .await
        .unwrap();
    connection.close().await.unwrap();
    value
}

pub async fn number(database: &Path, query: &str) -> i64 {
    let as_text = format!("SELECT CAST(({query}) AS TEXT)");
    text(database, &as_text).await.parse().unwrap()
}

/// A library with the real schema, one title, one trusted game and an account with keys.
pub async fn library(database: &Path) {
    let mut connection = SqliteConnectOptions::new()
        .filename(database)
        .create_if_missing(true)
        .connect()
        .await
        .unwrap();
    crate::rebuild::known_migrations()
        .run(&mut connection)
        .await
        .unwrap();
    connection.close().await.unwrap();
    run(
        database,
        &format!(
            "INSERT INTO account (id, username, displayName, mcpKey, tmdbToken, steamGridDbKey)
             VALUES (1, 'ez', 'Ez', '{KEY}', '{KEY}', '{KEY}');
             INSERT INTO items (uid, domain, title) VALUES ('m', 'media', 'A series');
             INSERT INTO items (uid, domain, title, launcher, launcherArgs, launcherTrusted)
             VALUES ('g', 'games', 'A game', 'D:\\a.exe', '', 1);"
        ),
    )
    .await;
}
