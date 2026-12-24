use serde_json::Value;
use tauri::{AppHandle, Manager};

const RELEASES_PAGE: &str = "https://github.com/niloodev/vee/releases";

const TEST_SERVER: &str = "http://127.0.0.1:";

/// Without an address or a key there is nothing to trust, so the app does not look for updates. A development build only takes them from a test server on this machine, whatever its config says.
fn can_update(updater: Option<&Value>, is_development: bool) -> bool {
    let Some(updater) = updater else {
        return false;
    };
    let has_address = updater["endpoints"].as_array().is_some_and(|endpoints| {
        !endpoints.is_empty() && (!is_development || endpoints.iter().all(is_test_server))
    });
    let has_key = updater["pubkey"]
        .as_str()
        .is_some_and(|key| !key.trim().is_empty());
    has_address && has_key
}

fn is_test_server(endpoint: &Value) -> bool {
    endpoint
        .as_str()
        .is_some_and(|address| address.starts_with(TEST_SERVER))
}

/// Tells if this copy updates itself. The development app does not.
#[tauri::command]
pub fn updates_supported(app: AppHandle) -> bool {
    can_update(
        app.config().plugins.0.get("updater"),
        cfg!(debug_assertions),
    )
}

/// Opens the releases in the browser. The window does not choose the address.
#[tauri::command(async)]
pub fn open_releases_page() -> Result<(), ()> {
    tauri_plugin_opener::open_url(RELEASES_PAGE, None::<&str>).map_err(|_| ())
}

/// Brings the window back: when Vee is opened a second time, and when Windows refuses the installer, because the updater hides the window before opening it.
#[tauri::command]
pub fn show_window(app: AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn updater_of(config: &str) -> Value {
        serde_json::from_str::<Value>(config).unwrap()["plugins"]["updater"].clone()
    }

    #[test]
    fn needs_an_address_and_a_key() {
        let address = json!(["https://example.com/latest.json"]);
        let installed = |updater: Value| can_update(Some(&updater), false);
        assert!(installed(json!({ "endpoints": address, "pubkey": "key" })));
        assert!(!installed(json!({ "endpoints": address, "pubkey": " " })));
        assert!(!installed(json!({ "endpoints": [], "pubkey": "key" })));
        assert!(!installed(json!({})));
        assert!(!can_update(None, false));
    }

    #[test]
    fn a_development_build_only_takes_updates_from_this_machine() {
        let development = |endpoints: Value| {
            can_update(
                Some(&json!({ "endpoints": endpoints, "pubkey": "key" })),
                true,
            )
        };
        let released = "https://github.com/niloodev/vee/releases/latest/download/latest.json";
        let local = "http://127.0.0.1:8787/latest.json";
        assert!(development(json!([local])));
        assert!(!development(json!([released])));
        assert!(!development(json!([local, released])));
        assert!(!development(json!([
            "http://127.0.0.1.example.com/latest.json"
        ])));
    }

    #[test]
    fn the_installed_app_reads_the_releases_and_refuses_an_unbound_version() {
        let updater = updater_of(include_str!("../tauri.conf.json"));
        let address = updater["endpoints"][0].as_str().unwrap();
        assert!(address.starts_with(RELEASES_PAGE));
        assert_eq!(updater["requireSignedVersion"], true);
    }

    #[test]
    fn the_development_app_never_replaces_itself() {
        let updater = updater_of(include_str!("../tauri.dev.conf.json"));
        assert_eq!(updater["endpoints"], json!([]));
        assert!(!can_update(Some(&updater), true));
    }
}
