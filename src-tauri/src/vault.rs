//! Keeps the access to other services in the Credential Manager of Windows, outside of the database and its backups.

use tauri::AppHandle;
use windows::core::{Result, HSTRING, PWSTR};
use windows::Win32::Foundation::ERROR_NOT_FOUND;
use windows::Win32::Security::Credentials::{
    CredDeleteW, CredFree, CredReadW, CredWriteW, CREDENTIALW, CRED_MAX_CREDENTIAL_BLOB_SIZE,
    CRED_PERSIST_LOCAL_MACHINE, CRED_TYPE_GENERIC,
};

/// One secret, named after the app and the service. The app of development keeps its own.
pub struct Secret(HSTRING);

impl Secret {
    pub fn of(app: &AppHandle, service: &str) -> Self {
        Self::named(&app.config().identifier, service)
    }

    fn named(app: &str, service: &str) -> Self {
        Self(HSTRING::from(format!("{app}/{service}")))
    }

    pub fn save(&self, value: &str) -> bool {
        if value.is_empty() || value.len() > CRED_MAX_CREDENTIAL_BLOB_SIZE as usize {
            return false;
        }
        let mut target = self.0.to_vec();
        target.push(0);
        let mut blob = value.as_bytes().to_vec();
        let credential = CREDENTIALW {
            Type: CRED_TYPE_GENERIC,
            TargetName: PWSTR(target.as_mut_ptr()),
            CredentialBlobSize: blob.len() as u32,
            CredentialBlob: blob.as_mut_ptr(),
            Persist: CRED_PERSIST_LOCAL_MACHINE,
            ..Default::default()
        };
        unsafe { CredWriteW(&credential, 0) }.is_ok()
    }

    pub fn read(&self) -> Option<String> {
        let mut found: *mut CREDENTIALW = std::ptr::null_mut();
        unsafe {
            CredReadW(&self.0, CRED_TYPE_GENERIC, None, &mut found).ok()?;
            let credential = &*found;
            let value = (!credential.CredentialBlob.is_null()).then(|| {
                std::slice::from_raw_parts(
                    credential.CredentialBlob,
                    credential.CredentialBlobSize as usize,
                )
                .to_vec()
            });
            CredFree(found as _);
            String::from_utf8(value?).ok()
        }
    }

    /// Deleting what is not there is fine.
    pub fn delete(&self) -> bool {
        let deleted: Result<()> = unsafe { CredDeleteW(&self.0, CRED_TYPE_GENERIC, None) };
        match deleted {
            Ok(()) => true,
            Err(error) => error.code() == ERROR_NOT_FOUND.to_hresult(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_replaces_and_deletes_a_secret() {
        let secret = Secret::named("com.vee.test", &std::process::id().to_string());
        assert_eq!(secret.read(), None);
        assert!(secret.save("first"));
        assert!(secret.save("sécond"));
        assert_eq!(secret.read().as_deref(), Some("sécond"));
        assert!(secret.delete());
        assert_eq!(secret.read(), None);
        assert!(secret.delete());
    }

    #[test]
    fn refuses_what_does_not_fit() {
        let secret = Secret::named("com.vee.test", "too-long");
        assert!(!secret.save(""));
        assert!(!secret.save(&"a".repeat(CRED_MAX_CREDENTIAL_BLOB_SIZE as usize + 1)));
        assert_eq!(secret.read(), None);
    }
}
