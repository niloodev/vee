//! The icon next to the clock. Vee can stay there with no window: the page goes on working, but draws nothing and gives memory back.

use std::sync::atomic::{AtomicBool, Ordering};

use tauri::menu::{MenuBuilder, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, State, WebviewWindow, Window, WindowEvent, Wry};
use webview2_com::Microsoft::Web::WebView2::Win32::{
    ICoreWebView2_19, COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW,
    COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL,
};
use windows::core::Interface;

use crate::MAIN_WINDOW;

const OPEN: &str = "open";
const QUIT: &str = "quit";

/// Whether closing the window leaves Vee next to the clock. Off until the window reads what the person chose, so one that does not load can be closed.
#[derive(Default)]
pub struct StaysOpen(AtomicBool);

pub struct Entries {
    open: MenuItem<Wry>,
    quit: MenuItem<Wry>,
}

/// A hidden page keeps its timers and its events, so the sync, the backup and the shortcuts still work.
pub fn rest(window: &WebviewWindow, is_resting: bool) {
    let level = if is_resting {
        COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_LOW
    } else {
        COREWEBVIEW2_MEMORY_USAGE_TARGET_LEVEL_NORMAL
    };
    let _ = window.with_webview(move |webview| {
        let changed = unsafe {
            let controller = webview.controller();
            controller
                .SetIsVisible(!is_resting)
                .and_then(|()| controller.CoreWebView2())
                .and_then(|page| page.cast::<ICoreWebView2_19>())
                .and_then(|page| page.SetMemoryUsageTargetLevel(level))
        };
        if let Err(error) = changed {
            log::warn!("resting: {error}");
        }
    });
}

pub fn show(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(MAIN_WINDOW) {
        rest(&window, false);
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

/// Brings the window back: when Vee is opened a second time, when a shortcut needs an answer, and when Windows refuses the installer, because the updater hides the window before opening it.
#[tauri::command]
pub fn show_window(app: AppHandle) {
    show(&app);
}

/// Hides the window instead of closing it, when the person wants Vee to stay open.
pub fn on_window_event(window: &Window, event: &WindowEvent) {
    let WindowEvent::CloseRequested { api, .. } = event else {
        return;
    };
    let app = window.app_handle();
    if window.label() != MAIN_WINDOW || !app.state::<StaysOpen>().0.load(Ordering::Relaxed) {
        return;
    }
    api.prevent_close();
    if window.hide().is_ok() {
        if let Some(window) = app.get_webview_window(MAIN_WINDOW) {
            rest(&window, true);
        }
    }
}

pub fn create(app: &AppHandle) -> tauri::Result<()> {
    let open = MenuItem::with_id(app, OPEN, "Open Vee", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, QUIT, "Quit", true, None::<&str>)?;
    let menu = MenuBuilder::new(app)
        .items(&[&open])
        .separator()
        .items(&[&quit])
        .build()?;
    app.manage(Entries { open, quit });

    let mut tray = TrayIconBuilder::new()
        .tooltip("Vee")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            OPEN => show(app),
            QUIT => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app).map(|_| ())
}

/// The window knows the language and what the person chose.
#[tauri::command]
pub fn set_tray(
    stays_open: bool,
    open_label: String,
    quit_label: String,
    choice: State<StaysOpen>,
    entries: State<Entries>,
) -> Result<(), String> {
    choice.0.store(stays_open, Ordering::Relaxed);
    entries
        .open
        .set_text(open_label)
        .and_then(|()| entries.quit.set_text(quit_label))
        .map_err(|error| error.to_string())
}
