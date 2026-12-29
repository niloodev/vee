mod backup;
mod backup_folder;
mod browser;
mod files;
mod installed;
mod launcher;
mod mcp;
mod rebuild;
mod recomp;
mod remote;
mod restore;
mod shell;
mod shortcuts;
mod steam;
mod steam_web;
mod stremio;
mod taskbar;
#[cfg(test)]
mod testing;
mod tray;
mod updates;
mod vault;

use tauri::ipc::Invoke;
use tauri::{Manager, WindowEvent};
use tauri_plugin_sql::{Migration, MigrationKind};

/// The window of Vee. The one of the Steam login shows pages from outside.
const MAIN_WINDOW: &str = "main";

/// Tauri already refuses commands from pages without a capability. This does not depend on it.
fn only_from_vee(
    handler: impl Fn(Invoke) -> bool + Send + Sync + 'static,
) -> impl Fn(Invoke) -> bool + Send + Sync + 'static {
    move |invoke| {
        if invoke.message.webview_ref().label() == MAIN_WINDOW {
            return handler(invoke);
        }
        invoke.resolver.reject("not allowed");
        true
    }
}

pub(crate) fn migrations() -> Vec<Migration> {
    vec![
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
        Migration {
            version: 14,
            description: "add_link_total",
            sql: include_str!("../migrations/0014_add_link_total.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 15,
            description: "emulated_to_common_games",
            sql: include_str!("../migrations/0015_emulated_to_common_games.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 16,
            description: "add_stays_open",
            sql: include_str!("../migrations/0016_add_stays_open.sql"),
            kind: MigrationKind::Up,
        },
    ]
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut context = tauri::generate_context!();
    let identifier = context.config().identifier.clone();
    let args: Vec<String> = std::env::args_os()
        .map(|arg| arg.to_string_lossy().into_owned())
        .collect();
    if shortcuts::asks_to_remove_all(&args) {
        return shortcuts::remove_all(&identifier);
    }
    shortcuts::name_process(&identifier);

    let game = shortcuts::game_to_play(&args);
    if game.is_some() {
        for window in &mut context.config_mut().app.windows {
            window.visible = false;
            window.focus = false;
        }
    }
    let migrations = migrations();
    let schema_version = migrations.last().map_or(0, |migration| migration.version);

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(
            |app, args, _cwd| match shortcuts::game_to_play(&args) {
                Some(game) => shortcuts::ask_to_play(app, game),
                None => tray::show(app),
            },
        ))
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(mcp::Mcp::default())
        .manage(stremio::Stremio::default())
        .manage(recomp::Recomp::default())
        .manage(steam_web::SteamWeb::default())
        .manage(backup::SchemaVersion(schema_version))
        .manage(backup::LibraryFile::default())
        .manage(restore::Restore::default())
        .manage(shortcuts::PlayRequest::default())
        .manage(tray::StaysOpen::default())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:vee.db", migrations)
                .build(),
        )
        .on_window_event(|window, event| {
            tray::on_window_event(window, event);
            if window.label() == MAIN_WINDOW && matches!(event, WindowEvent::Destroyed) {
                steam_web::close_window(window.app_handle());
            }
        })
        .invoke_handler(only_from_vee(tauri::generate_handler![
            backup::prepare_database,
            backup::storage_info,
            backup::new_backup,
            backup::prune_backups,
            backup_folder::backup_folder,
            backup_folder::pick_backup_folder,
            backup_folder::forget_backup_folder,
            backup_folder::copy_to_backup_folder,
            browser::open_image_search,
            browser::open_key_page,
            installed::list_installed_games,
            installed::pick_program,
            installed::read_program_images,
            launcher::launch_game,
            mcp::mcp_start,
            mcp::mcp_stop,
            mcp::mcp_answer,
            recomp::recomp_library,
            recomp::recomp_stamp,
            recomp::recomp_details,
            recomp::recomp_image,
            recomp::recomp_open,
            restore::list_backups,
            restore::pick_backup,
            restore::check_backup,
            restore::restore_backup,
            shortcuts::take_play_request,
            shortcuts::shortcut_games,
            shortcuts::shortcut_places,
            shortcuts::create_shortcut,
            shortcuts::remove_shortcut,
            shortcuts::refresh_shortcuts,
            shortcuts::forget_shortcuts,
            shortcuts::pin_to_taskbar,
            steam::steam_accounts,
            steam::steam_local_games,
            steam::steam_stamp,
            steam_web::steam_login,
            steam_web::steam_focus_login,
            steam_web::steam_cancel_login,
            steam_web::steam_check_key,
            steam_web::steam_save_key,
            steam_web::steam_library,
            steam_web::steam_details,
            steam_web::steam_image,
            steam_web::steam_open,
            steam_web::steam_forget,
            stremio::stremio_start,
            stremio::stremio_open_link,
            stremio::stremio_check,
            stremio::stremio_cancel,
            stremio::stremio_library,
            stremio::stremio_details,
            stremio::stremio_image,
            stremio::stremio_open,
            stremio::stremio_disconnect,
            tray::set_tray,
            tray::show_window,
            updates::updates_supported,
            updates::open_releases_page
        ]))
        .setup(move |app| {
            tray::create(app.handle())?;
            if let Some(game) = game {
                shortcuts::ask_to_play(app.handle(), game);
                if let Some(window) = app.get_webview_window(MAIN_WINDOW) {
                    tray::rest(&window, true);
                }
            }
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(context)
        .expect("error while running tauri application");
}
