mod backup;
mod browser;
mod files;
mod installed;
mod launcher;
mod mcp;
mod remote;
mod shell;
mod steam;
mod stremio;
mod updates;
mod vault;

use tauri_plugin_sql::{Migration, MigrationKind};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![
        Migration {
            version: 1,
            description: "create_account_table",
            sql: "CREATE TABLE IF NOT EXISTS account (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      username TEXT NOT NULL,
      displayName TEXT NOT NULL,
      avatar TEXT NOT NULL DEFAULT '',
      mcpEnabled INTEGER NOT NULL DEFAULT 0,
      mcpKey TEXT NOT NULL DEFAULT ''
    );",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "create_items_table",
            sql: "CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        domain TEXT NOT NULL,
        title TEXT NOT NULL,
        rating INTEGER NOT NULL DEFAULT 0,
        year INTEGER,
        genres TEXT NOT NULL DEFAULT '[]',
        notes TEXT NOT NULL DEFAULT '',
        cover TEXT NOT NULL DEFAULT '',
        type TEXT,
        status TEXT,
        value INTEGER,
        total INTEGER,
        unit TEXT,
        epMinute INTEGER,
        epDuration INTEGER,
        subtitle TEXT,
        synopsis TEXT,
        gameType TEXT,
        platform TEXT,
        developer TEXT,
        publisher TEXT,
        playtime INTEGER,
        lastPlayed TEXT,
        installSize INTEGER,
        installDir TEXT,
        launcher TEXT,
        icon TEXT,
        description TEXT,
        prevStatus TEXT,
        createdAt TEXT,
        updatedAt TEXT
      );",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "add_account_accent_colors",
            sql: "ALTER TABLE account ADD COLUMN mediaColor TEXT NOT NULL DEFAULT '';
            ALTER TABLE account ADD COLUMN gamesColor TEXT NOT NULL DEFAULT '';",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "add_item_uid",
            sql: include_str!("../migrations/0004_add_item_uid.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 5,
            description: "create_progress_log",
            sql: include_str!("../migrations/0005_create_progress_log.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 6,
            description: "add_launch_options",
            sql: include_str!("../migrations/0006_add_launch_options.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 7,
            description: "add_cover_keys",
            sql: include_str!("../migrations/0007_add_cover_keys.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 8,
            description: "reset_mcp_key",
            sql: include_str!("../migrations/0008_reset_mcp_key.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 9,
            description: "add_language",
            sql: include_str!("../migrations/0009_add_language.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 10,
            description: "add_item_color",
            sql: include_str!("../migrations/0010_add_item_color.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 11,
            description: "add_item_banner",
            sql: include_str!("../migrations/0011_add_item_banner.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 12,
            description: "add_check_updates",
            sql: include_str!("../migrations/0012_add_check_updates.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 13,
            description: "create_integrations",
            sql: include_str!("../migrations/0013_create_integrations.sql"),
            kind: MigrationKind::Up,
        },
    ];

    let schema_version = migrations.last().map_or(0, |migration| migration.version);

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            updates::show_window(app.clone());
        }))
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(mcp::Mcp::default())
        .manage(stremio::Stremio::default())
        .manage(backup::SchemaVersion(schema_version))
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:vee.db", migrations)
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            backup::prepare_database,
            backup::storage_info,
            backup::new_backup,
            backup::prune_backups,
            browser::open_image_search,
            installed::list_installed_games,
            installed::pick_program,
            installed::read_program_images,
            launcher::launch_game,
            mcp::mcp_start,
            mcp::mcp_stop,
            mcp::mcp_answer,
            stremio::stremio_start,
            stremio::stremio_open_link,
            stremio::stremio_check,
            stremio::stremio_cancel,
            stremio::stremio_library,
            stremio::stremio_details,
            stremio::stremio_image,
            stremio::stremio_open,
            stremio::stremio_disconnect,
            updates::updates_supported,
            updates::open_releases_page,
            updates::show_window
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
