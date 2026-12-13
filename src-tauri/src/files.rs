use std::fs::File;
use std::io::Read;
use std::path::Path;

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
