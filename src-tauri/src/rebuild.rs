//! Builds a library from the rows of a backup. The file of the backup never becomes the library: its schema could hold constraints that turn off what Vee sets on it, so only the values come out of it, into a database made here.

use std::path::Path;

use sqlx::migrate::{Migration, MigrationType, Migrator};
use sqlx::sqlite::{SqliteConnectOptions, SqliteConnection};
use sqlx::{AssertSqlSafe, ConnectOptions, Connection, SqlSafeStr};

/// Every table of Vee, and which of its rows count.
const TABLES: [(&str, &str); 5] = [
    ("account", "WHERE id = 1"),
    ("items", ""),
    ("progress_log", ""),
    ("integrations", ""),
    ("integration_links", ""),
];

const IMAGES: [(&str, &str); 4] = [
    ("account", "avatar"),
    ("items", "cover"),
    ("items", "banner"),
    ("items", "icon"),
];

/// The same images that `imageSchema` accepts in the window.
const IMAGE_STARTS: [&str; 4] = [
    "data:image/png;base64,",
    "data:image/jpeg;base64,",
    "data:image/webp;base64,",
    "data:image/gif;base64,",
];
const MAX_IMAGE_LENGTH: usize = 3_000_000;

pub fn known_migrations() -> Migrator {
    Migrator::with_migrations(
        crate::migrations()
            .into_iter()
            .map(|migration| {
                Migration::new(
                    migration.version,
                    migration.description.into(),
                    MigrationType::ReversibleUp,
                    migration.sql.into_sql_str(),
                    false,
                )
            })
            .collect(),
    )
}

/// Kept by halves, up to the last number. SQLite holds them in a column of whole numbers without losing anything.
const BY_HALVES: [(&str, &str, u8); 1] = [("items", "rating", 5)];

/// Reads a column as the type it has in Vee: SQLite keeps any value in any column.
fn as_declared(table: &str, name: &str, kind: &str, is_required: bool) -> String {
    let (value, empty) = if kind == "INTEGER" {
        let halves = BY_HALVES
            .iter()
            .find(|(of, column, _)| (*of, *column) == (table, name));
        let number = match halves {
            Some((.., most)) => format!("min(round(\"{name}\" * 2) / 2, {most})"),
            None => format!("CAST(\"{name}\" AS INTEGER)"),
        };
        (
            format!(
                "CASE WHEN typeof(\"{name}\") IN ('integer', 'real') THEN max({number}, 0) END"
            ),
            "0",
        )
    } else {
        (format!("CAST(\"{name}\" AS TEXT)"), "''")
    };
    if is_required {
        format!("COALESCE({value}, {empty})")
    } else {
        value
    }
}

/// The columns come from the schema made here, so a new one is never forgotten.
async fn copy_table(
    connection: &mut SqliteConnection,
    table: &str,
    rows: &str,
) -> sqlx::Result<()> {
    let columns: Vec<(String, String, bool)> =
        sqlx::query_as("SELECT name, type, \"notnull\" FROM pragma_table_info(?1, 'main')")
            .bind(table.to_owned())
            .fetch_all(&mut *connection)
            .await?;
    let names: Vec<_> = columns
        .iter()
        .map(|(name, ..)| format!("\"{name}\""))
        .collect();
    let values: Vec<_> = columns
        .iter()
        .map(|(name, kind, is_required)| as_declared(table, name, kind, *is_required))
        .collect();
    let copy = format!(
        "INSERT INTO main.{table} ({}) SELECT {} FROM backup.{table} {rows}",
        names.join(", "),
        values.join(", ")
    );
    sqlx::query(AssertSqlSafe(copy)).execute(connection).await?;
    Ok(())
}

/// Makes a new library with the rows of the backup, which has to be in the schema of today already.
pub async fn rebuild(backup: &Path, library: &Path) -> sqlx::Result<()> {
    let mut connection = SqliteConnectOptions::new()
        .filename(library)
        .create_if_missing(true)
        .pragma("trusted_schema", "OFF")
        .connect()
        .await?;
    known_migrations()
        .run_direct(None, &mut connection, false)
        .await?;
    sqlx::query("ATTACH ?1 AS backup")
        .bind(backup.to_string_lossy().into_owned())
        .execute(&mut connection)
        .await?;
    for (table, rows) in TABLES {
        copy_table(&mut connection, table, rows).await?;
    }
    connection.close().await
}

/// Leaves only images kept inside of the library: an address would be a request to someone else.
pub async fn drop_odd_images(connection: &mut SqliteConnection) -> sqlx::Result<()> {
    for (table, column) in IMAGES {
        let starts = IMAGE_STARTS
            .map(|start| format!("{column} GLOB '{start}?*'"))
            .join(" OR ");
        let drop = format!(
            "UPDATE main.{table} SET {column} = '' WHERE {column} <> '' AND NOT (
                length({column}) <= {MAX_IMAGE_LENGTH} AND ({starts})
                AND substr({column}, instr({column}, ',') + 1) NOT GLOB '*[^A-Za-z0-9+/=]*')"
        );
        sqlx::query(AssertSqlSafe(drop))
            .execute(&mut *connection)
            .await?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::testing::{library, number, run, temp_dir, text};
    use std::fs;

    #[tokio::test]
    async fn copies_every_table_of_vee() {
        let dir = temp_dir("rebuild-tables");
        let source = dir.join("source.db");
        library(&source).await;

        let known = TABLES.map(|(table, _)| format!("'{table}'")).join(", ");
        let forgotten = format!(
            "SELECT COUNT(*) FROM sqlite_schema WHERE type = 'table'
             AND name NOT LIKE 'sqlite\\_%' ESCAPE '\\' AND name <> '_sqlx_migrations' AND name NOT IN ({known})"
        );

        assert_eq!(number(&source, &forgotten).await, 0);
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn knows_how_to_read_the_type_of_every_column() {
        let dir = temp_dir("rebuild-columns");
        let source = dir.join("source.db");
        library(&source).await;

        for (table, _) in TABLES {
            let unknown = format!(
                "SELECT COUNT(*) FROM pragma_table_info('{table}') WHERE type NOT IN ('TEXT', 'INTEGER')"
            );
            assert_eq!(number(&source, &unknown).await, 0, "{table}");
        }
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn keeps_every_value_of_a_library() {
        let dir = temp_dir("rebuild-same");
        let (source, target) = (dir.join("source.db"), dir.join("target.db"));
        library(&source).await;
        run(
            &source,
            "UPDATE items SET id = id + 40, year = 1999, playtime = 90, rating = 3.5 WHERE uid = 'g';
             UPDATE items SET rating = 4 WHERE uid = 'm';
             INSERT INTO progress_log (uid, itemUid, minutes, loggedAt) VALUES ('p', 'm', 24, '2026-01-01');
             INSERT INTO integrations (service, accountId) VALUES ('stremio', 'me');
             INSERT INTO integration_links (service, externalId, seen, total) VALUES ('stremio', 'tt1', 'x', 8);",
        )
        .await;

        rebuild(&source, &target).await.unwrap();

        for (table, _) in TABLES {
            let changed = format!(
                "ATTACH '{}' AS other;
                 CREATE TABLE changed AS SELECT * FROM (SELECT * FROM main.{table} EXCEPT SELECT * FROM other.{table});",
                source.display()
            );
            run(&target, &changed).await;
            assert_eq!(number(&target, "SELECT COUNT(*) FROM changed").await, 0);
            assert!(number(&target, &format!("SELECT COUNT(*) FROM {table}")).await > 0);
            run(&target, "DROP TABLE changed").await;
        }
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn reads_each_value_as_the_type_of_its_column() {
        let dir = temp_dir("rebuild-types");
        let (source, target) = (dir.join("source.db"), dir.join("target.db"));
        library(&source).await;
        run(
            &source,
            "UPDATE items SET title = x'41', rating = 'many', year = 'x', playtime = -5 WHERE uid = 'g'",
        )
        .await;

        rebuild(&source, &target).await.unwrap();

        let values = "SELECT typeof(title) || title || '/' || rating || '/' || COALESCE(year, 'none') || '/' || playtime
             FROM items WHERE uid = 'g'";
        assert_eq!(text(&target, values).await, "textA/0/none/0");
        fs::remove_dir_all(dir).unwrap();
    }

    #[tokio::test]
    async fn reads_a_rating_in_halves_and_never_past_the_most() {
        let dir = temp_dir("rebuild-rating");
        for (index, (kept, read)) in [
            ("3.3", "3.5"),
            ("7.5", "5"),
            ("99", "5"),
            ("9e999", "5"),
            ("1e308", "5"),
            ("-9e999", "0"),
        ]
        .into_iter()
        .enumerate()
        {
            let source = dir.join(format!("source-{index}.db"));
            let target = dir.join(format!("target-{index}.db"));
            library(&source).await;
            run(
                &source,
                &format!("UPDATE items SET rating = {kept} WHERE uid = 'g'"),
            )
            .await;

            rebuild(&source, &target).await.unwrap();

            let rating = "SELECT CAST(rating AS TEXT) FROM items WHERE uid = 'g'";
            assert_eq!(text(&target, rating).await, read, "{kept}");
        }
        fs::remove_dir_all(dir).unwrap();
    }
}
