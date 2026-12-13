use tauri::Url;

const IMAGE_SEARCH: &str = "https://www.google.com/search";
const IMAGES_TAB: &str = "2";
const MAX_QUERY: usize = 400;

fn image_search_url(query: &str) -> Option<Url> {
    let query: String = query.trim().chars().take(MAX_QUERY).collect();
    if query.is_empty() {
        return None;
    }
    Url::parse_with_params(IMAGE_SEARCH, [("udm", IMAGES_TAB), ("q", &query)]).ok()
}

/// Opens an image search in the browser. The window only chooses the words, never the address.
#[tauri::command(async)]
pub fn open_image_search(query: String) -> Result<(), ()> {
    let url = image_search_url(&query).ok_or(())?;
    tauri_plugin_opener::open_url(url.as_str(), None::<&str>).map_err(|_| ())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_the_words_inside_the_query() {
        let url = image_search_url("a&udm=1 #b \" https://evil.com").unwrap();
        assert_eq!(url.host_str(), Some("www.google.com"));
        assert_eq!(url.path(), "/search");
        assert_eq!(url.fragment(), None);
        let pairs: Vec<_> = url.query_pairs().into_owned().collect();
        assert_eq!(
            pairs,
            [
                ("udm".into(), "2".into()),
                ("q".into(), "a&udm=1 #b \" https://evil.com".to_string())
            ]
        );
    }

    #[test]
    fn limits_the_query_and_refuses_an_empty_one() {
        let url = image_search_url(&"é".repeat(1000)).unwrap();
        let query = url.query_pairs().last().unwrap().1.into_owned();
        assert_eq!(query.chars().count(), MAX_QUERY);
        assert!(image_search_url("  ").is_none());
    }
}
