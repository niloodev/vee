//! Asks other computers for data, with limits. Addresses that Vee does not choose only reach the public internet.

use std::net::{IpAddr, SocketAddr};
use std::sync::{Arc, OnceLock};
use std::time::Duration;

use serde::Serialize;
use serde_json::Value;
use tauri::Url;
use tauri_plugin_http::reqwest::dns::{Addrs, Name, Resolve, Resolving};
use tauri_plugin_http::reqwest::redirect::Policy;
use tauri_plugin_http::reqwest::{Client, ClientBuilder, RequestBuilder, Response, StatusCode};

const TIMEOUT: Duration = Duration::from_secs(20);
const CONNECT_TIMEOUT: Duration = Duration::from_secs(8);
const MAX_PIXELS: u64 = 50_000_000;
const MAX_REDIRECTS: usize = 5;
const USER_AGENT: &str = concat!("Vee/", env!("CARGO_PKG_VERSION"));

/// What the window needs to know about a failure. The address never goes along: it can carry a secret.
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Trouble {
    Expired,
    Offline,
    Missing,
}

fn is_public(address: IpAddr) -> bool {
    match address {
        IpAddr::V4(ip) => {
            let [a, b, c, _] = ip.octets();
            !(ip.is_private()
                || ip.is_loopback()
                || ip.is_link_local()
                || ip.is_broadcast()
                || ip.is_documentation()
                || ip.is_multicast()
                || a == 0
                || a >= 240
                || (a == 100 && (64..128).contains(&b))
                || (a == 192 && b == 0 && c == 0)
                || (a == 198 && (b == 18 || b == 19)))
        }
        IpAddr::V6(ip) => {
            if let Some(ip) = ip.to_ipv4_mapped() {
                return is_public(IpAddr::V4(ip));
            }
            // Only 2000::/3 is public. In there, 2002::/16 and 2001::/32 wrap IPv4 addresses.
            let [first, second, ..] = ip.segments();
            first & 0xe000 == 0x2000
                && first != 0x2002
                && !(first == 0x2001 && (second == 0 || second == 0xdb8))
        }
    }
}

/// HTTPS with a name, or with an address of the public internet. Names are checked again when they are resolved.
pub fn is_public_url(url: &Url) -> bool {
    url.scheme() == "https"
        && url.host_str().is_some_and(|host| {
            let host = host.trim_start_matches("[").trim_end_matches("]");
            host.parse().map_or(true, is_public)
        })
}

struct PublicOnly;

impl Resolve for PublicOnly {
    fn resolve(&self, name: Name) -> Resolving {
        Box::pin(async move {
            let found: Vec<SocketAddr> = tokio::net::lookup_host((name.as_str(), 0))
                .await?
                .filter(|address| is_public(address.ip()))
                .collect();
            if found.is_empty() {
                return Err("not on the public internet".into());
            }
            Ok(Box::new(found.into_iter()) as Addrs)
        })
    }
}

fn builder() -> ClientBuilder {
    Client::builder()
        .user_agent(USER_AGENT)
        .timeout(TIMEOUT)
        .connect_timeout(CONNECT_TIMEOUT)
        .https_only(true)
        // The address of an addon can carry a secret, and a redirect would show it to someone else.
        .referer(false)
}

/// For the addresses written in the code of Vee.
pub fn fixed() -> &'static Client {
    static CLIENT: OnceLock<Client> = OnceLock::new();
    CLIENT.get_or_init(|| {
        builder()
            .redirect(Policy::none())
            .build()
            .expect("a client with fixed options")
    })
}

/// For addresses that come from an account. A proxy would resolve the names itself, so there is none.
pub fn public() -> &'static Client {
    static CLIENT: OnceLock<Client> = OnceLock::new();
    CLIENT.get_or_init(|| {
        builder()
            .no_proxy()
            .dns_resolver(Arc::new(PublicOnly))
            .redirect(Policy::custom(|attempt| {
                if attempt.previous().len() > MAX_REDIRECTS || !is_public_url(attempt.url()) {
                    attempt.stop()
                } else {
                    attempt.follow()
                }
            }))
            .build()
            .expect("a client with fixed options")
    })
}

async fn read_body(mut response: Response, limit: usize) -> Result<Vec<u8>, Trouble> {
    let mut body = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| Trouble::Offline)? {
        if body.len() + chunk.len() > limit {
            return Err(Trouble::Missing);
        }
        body.extend_from_slice(&chunk);
    }
    Ok(body)
}

fn trouble_of(status: StatusCode) -> Option<Trouble> {
    match status {
        status if status.is_success() => None,
        StatusCode::UNAUTHORIZED | StatusCode::FORBIDDEN => Some(Trouble::Expired),
        StatusCode::TOO_MANY_REQUESTS | StatusCode::REQUEST_TIMEOUT => Some(Trouble::Offline),
        status if status.is_client_error() || status.is_redirection() => Some(Trouble::Missing),
        _ => Some(Trouble::Offline),
    }
}

pub async fn bytes(request: RequestBuilder, limit: usize) -> Result<Vec<u8>, Trouble> {
    let response = request.send().await.map_err(|_| Trouble::Offline)?;
    match trouble_of(response.status()) {
        Some(trouble) => Err(trouble),
        None => read_body(response, limit).await,
    }
}

pub async fn json(request: RequestBuilder, limit: usize) -> Result<Value, Trouble> {
    let body = bytes(request, limit).await?;
    serde_json::from_slice(&body).map_err(|_| Trouble::Missing)
}

fn little(bytes: &[u8], at: usize, length: usize) -> Option<u64> {
    let number = bytes.get(at..at + length)?.iter().rev();
    Some(number.fold(0, |sum, byte| sum << 8 | u64::from(*byte)))
}

fn big(bytes: &[u8], at: usize, length: usize) -> Option<u64> {
    let number = bytes.get(at..at + length)?.iter();
    Some(number.fold(0, |sum, byte| sum << 8 | u64::from(*byte)))
}

fn webp_size(bytes: &[u8]) -> Option<(u64, u64)> {
    match bytes.get(12..16)? {
        b"VP8X" => Some((little(bytes, 24, 3)? + 1, little(bytes, 27, 3)? + 1)),
        b"VP8L" => {
            let bits = little(bytes, 21, 4)?;
            Some(((bits & 0x3fff) + 1, (bits >> 14 & 0x3fff) + 1))
        }
        b"VP8 " => Some((
            little(bytes, 26, 2)? & 0x3fff,
            little(bytes, 28, 2)? & 0x3fff,
        )),
        _ => None,
    }
}

/// Goes from segment to segment until the one that starts the picture.
fn jpeg_size(bytes: &[u8]) -> Option<(u64, u64)> {
    let mut at = 2;
    loop {
        if *bytes.get(at)? != 0xff {
            return None;
        }
        match *bytes.get(at + 1)? {
            0xff => at += 1,
            0xc4 | 0xc8 | 0xcc => at += 2 + big(bytes, at + 2, 2)? as usize,
            0xc0..=0xcf => return Some((big(bytes, at + 7, 2)?, big(bytes, at + 5, 2)?)),
            0x01 | 0xd0..=0xd9 => at += 2,
            _ => at += 2 + big(bytes, at + 2, 2)? as usize,
        }
    }
}

fn image_size(bytes: &[u8]) -> Option<(u64, u64)> {
    if bytes.starts_with(b"\x89PNG\r\n\x1a\n") {
        Some((big(bytes, 16, 4)?, big(bytes, 20, 4)?))
    } else if bytes.starts_with(b"\xff\xd8\xff") {
        jpeg_size(bytes)
    } else if bytes.starts_with(b"GIF8") {
        Some((little(bytes, 6, 2)?, little(bytes, 8, 2)?))
    } else if bytes.starts_with(b"RIFF") && bytes.get(8..12) == Some(b"WEBP") {
        webp_size(bytes)
    } else {
        None
    }
}

/// Whether the bytes start like an image the window can decode. A small file can open into a huge
/// picture, so the size it announces has to be sane too.
pub fn is_image(bytes: &[u8]) -> bool {
    image_size(bytes).is_some_and(|(width, height)| {
        let pixels = width.saturating_mul(height);
        pixels > 0 && pixels <= MAX_PIXELS
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn url(text: &str) -> Url {
        Url::parse(text).unwrap()
    }

    #[test]
    fn tells_the_public_internet_from_the_rest() {
        for ip in ["1.1.1.1", "8.8.8.8", "2606:4700::1111", "::ffff:8.8.8.8"] {
            assert!(is_public(ip.parse().unwrap()), "{ip}");
        }
        for ip in [
            "127.0.0.1",
            "10.0.0.1",
            "172.16.0.1",
            "192.168.1.1",
            "169.254.169.254",
            "100.64.0.1",
            "0.0.0.0",
            "192.0.0.1",
            "198.18.0.1",
            "224.0.0.1",
            "255.255.255.255",
            "::1",
            "::",
            "fc00::1",
            "fe80::1",
            "::ffff:127.0.0.1",
            "::127.0.0.1",
            "64:ff9b::7f00:1",
            "2002:7f00:1::",
            "2001::1",
        ] {
            assert!(!is_public(ip.parse().unwrap()), "{ip}");
        }
    }

    #[test]
    fn refuses_addresses_that_skip_the_names() {
        assert!(is_public_url(&url("https://example.com/manifest.json")));
        assert!(is_public_url(&url("https://1.1.1.1/")));
        for text in [
            "http://example.com/",
            "https://127.0.0.1/",
            "https://2130706433/",
            "https://0x7f.1/",
            "https://[::1]/",
            "https://[::ffff:10.0.0.1]/",
            "ftp://example.com/",
        ] {
            assert!(!is_public_url(&url(text)), "{text}");
        }
    }

    #[test]
    fn knows_the_images_the_window_can_decode() {
        let png = b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\x02\0\0\0\x01\0";
        assert_eq!(image_size(png), Some((512, 256)));
        let gif = b"GIF89a\x10\0\x20\0";
        assert_eq!(image_size(gif), Some((16, 32)));
        let jpeg = b"\xff\xd8\xff\xe0\0\x04ab\xff\xc4\0\x02\xff\xc2\0\x0b\x08\x01\0\x02\0";
        assert_eq!(image_size(jpeg), Some((512, 256)));
        let mut webp = b"RIFF\0\0\0\0WEBPVP8X".to_vec();
        webp.extend([10, 0, 0, 0, 0, 0, 0, 0, 0xff, 1, 0, 0xff, 0, 0]);
        assert_eq!(image_size(&webp), Some((512, 256)));
        let mut plain = b"RIFF\0\0\0\0WEBPVP8 ".to_vec();
        plain.extend([0, 0, 0, 0, 0, 0, 0, 0x9d, 1, 0x2a, 0, 2, 0, 1]);
        assert_eq!(image_size(&plain), Some((512, 256)));
        let mut lossless = b"RIFF\0\0\0\0WEBPVP8L".to_vec();
        lossless.extend([0, 0, 0, 0, 0x2f, 0xff, 0xc1, 0x3f, 0]);
        assert_eq!(image_size(&lossless), Some((512, 256)));
        for image in [&png[..], gif, jpeg, &webp, &plain, &lossless] {
            assert!(is_image(image));
        }
        for other in [
            &b"\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\xff\xff\0\0\xff\xff"[..],
            b"\x89PNG\r\n\x1a\n",
            b"\xff\xd8\xff\xe0",
            b"\xff\xd8\xff\xe0\xff\xff",
            b"GIF89a\0\0\0\0",
            b"<svg></svg>",
            b"RIFF\0\0\0\0WAVE",
            b"RIFF",
            b"{}",
            b"",
        ] {
            assert!(!is_image(other));
        }
    }

    #[tokio::test]
    async fn does_not_reach_a_name_of_this_computer() {
        let request = public().get("https://localhost/");
        assert_eq!(bytes(request, 10).await, Err(Trouble::Offline));
        assert!(PublicOnly
            .resolve("localhost".parse().unwrap())
            .await
            .is_err());
    }
}
