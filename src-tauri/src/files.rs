use std::fs::{self, File};
use std::io::{self, Read};
use std::path::Path;
use std::thread;
use std::time::Duration;

const RENAME_TRIES: u32 = 5;
const RENAME_WAIT: Duration = Duration::from_millis(100);

/// Reads a whole file, or nothing when it is missing or larger than the limit.
pub fn read_limited(path: &Path, limit: u64) -> Option<Vec<u8>> {
    let mut content = Vec::new();
    File::open(path)
        .ok()?
        .take(limit + 1)
        .read_to_end(&mut content)
        .ok()?;
    (content.len() as u64 <= limit).then_some(content)
}

pub fn starts_with(path: &Path, start: &[u8]) -> bool {
    let mut found = vec![0; start.len()];
    File::open(path)
        .and_then(|mut file| file.read_exact(&mut found))
        .is_ok_and(|()| found == start)
}

/// An antivirus or the program of a cloud can hold a file for a moment right after it is written.
pub fn rename_patiently(from: &Path, to: &Path) -> io::Result<()> {
    for _ in 1..RENAME_TRIES {
        match fs::rename(from, to) {
            Err(error) if error.kind() != io::ErrorKind::NotFound => thread::sleep(RENAME_WAIT),
            done => return done,
        }
    }
    fs::rename(from, to)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn refuses_files_over_the_limit() {
        let path = std::env::temp_dir().join(format!("vee-limit-{}", std::process::id()));
        std::fs::write(&path, b"12345").unwrap();
        assert_eq!(read_limited(&path, 5).as_deref(), Some(&b"12345"[..]));
        assert_eq!(read_limited(&path, 4), None);
        std::fs::remove_file(&path).unwrap();
        assert_eq!(read_limited(&path, 5), None);
    }
}
