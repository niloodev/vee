use serde_json::Value;
use tauri::{AppHandle, Manager};

const RELEASES_PAGE: &str = "https://github.com/niloodev/vee/releases";

/// Without an address or a key there is nothing to trust, so the app does not look for updates.
fn can_update(updater: Option<&Value>) -> bool {
    let Some(updater) = updater else {
        return false;
    };
    let has_address = updater["endpoints"]
        .as_array()
        .is_some_and(|endpoints| !endpoints.is_empty());
    let has_key = updater["pubkey"]
        .as_str()
        .is_some_and(|key| !key.trim().is_empty());
    has_address && has_key
}

/// Tells if this copy updates itself. The development app does not.
#[tauri::command]
pub fn updates_supported(app: AppHandle) -> bool {
    can_update(app.config().plugins.0.get("updater"))
}

/// Opens the releases in the browser. The window does not choose the address.
#[tauri::command(async)]
pub fn open_releases_page() -> Result<(), ()> {
    tauri_plugin_opener::open_url(RELEASES_PAGE, None::<&str>).map_err(|_| ())
}

/// The updater hides the window before it opens the installer. When Windows refuses to open it, the window has to come back.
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
        assert!(can_update(Some(
            &json!({ "endpoints": address, "pubkey": "key" })
        )));
        assert!(!can_update(Some(
            &json!({ "endpoints": address, "pubkey": " " })
        )));
        assert!(!can_update(Some(
            &json!({ "endpoints": [], "pubkey": "key" })
        )));
        assert!(!can_update(Some(&json!({}))));
        assert!(!can_update(None));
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
        assert!(!can_update(Some(&updater)));
    }
}
