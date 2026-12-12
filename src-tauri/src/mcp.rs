use std::collections::HashMap;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use axum::extract::{Request, State};
use axum::http::header::AUTHORIZATION;
use axum::http::StatusCode;
use axum::middleware::{self, Next};
use axum::response::{IntoResponse, Response};
use axum::Router;
use futures::future::BoxFuture;
use rmcp::model::{
    CallToolRequestParams, CallToolResponse, CallToolResult, ContentBlock, Implementation,
    ListToolsResult, PaginatedRequestParams, ServerCapabilities, Tool,
};
use rmcp::service::RequestContext;
use rmcp::transport::streamable_http_server::session::local::LocalSessionManager;
use rmcp::transport::streamable_http_server::{StreamableHttpServerConfig, StreamableHttpService};
use rmcp::{ErrorData, RoleServer, ServerHandler};
use serde::Serialize;
use serde_json::Value;
use tauri::{AppHandle, Emitter, State as TauriState};
use tokio::net::TcpListener;
use tokio::sync::{oneshot, Mutex as AsyncMutex};
use tokio::task::JoinHandle;
use tokio_util::sync::CancellationToken;

const ADDRESS: &str = "127.0.0.1:2215";
const REQUEST_EVENT: &str = "mcp-request";
const ANSWER_TIMEOUT: Duration = Duration::from_secs(30);
const MAX_BODY: usize = 1024 * 1024;
const MIN_KEY_LENGTH: usize = 32;
const INSTRUCTIONS: &str = "Vee is a personal library of media (series, films, podcasts, video series) and games. Search before adding, to avoid duplicates. Items are identified by uid. Nothing can be deleted from here.";

type Answer = Result<Value, String>;
type Bridge = Arc<dyn Fn(String, Value) -> BoxFuture<'static, Answer> + Send + Sync>;

/// Serves the tools described by the window and hands every call back to it.
#[derive(Clone)]
struct Library {
    tools: Arc<Vec<Tool>>,
    bridge: Bridge,
}

impl ServerHandler for Library {
    fn get_info(&self) -> rmcp::model::ServerConfig {
        let mut info =
            rmcp::model::ServerConfig::new(ServerCapabilities::builder().enable_tools().build());
        info.server_info = Implementation::new("vee", env!("CARGO_PKG_VERSION"));
        info.instructions = Some(INSTRUCTIONS.into());
        info
    }

    async fn list_tools(
        &self,
        _request: Option<PaginatedRequestParams>,
        _context: RequestContext<RoleServer>,
    ) -> Result<ListToolsResult, ErrorData> {
        Ok(ListToolsResult::with_all_items(self.tools.to_vec()))
    }

    async fn call_tool(
        &self,
        request: CallToolRequestParams,
        _context: RequestContext<RoleServer>,
    ) -> Result<CallToolResponse, ErrorData> {
        if !self.tools.iter().any(|tool| tool.name == request.name) {
            return Err(ErrorData::invalid_params("Unknown tool", None));
        }
        let arguments = Value::Object(request.arguments.unwrap_or_default());
        let result = match (self.bridge)(request.name.into_owned(), arguments).await {
            Ok(value) => CallToolResult::success(vec![ContentBlock::text(value.to_string())]),
            Err(message) => CallToolResult::error(vec![ContentBlock::text(message)]),
        };
        Ok(result.into())
    }
}

/// Takes the same time whatever the position of the first difference.
fn is_same_key(given: &[u8], expected: &[u8]) -> bool {
    given.len() == expected.len()
        && given
            .iter()
            .zip(expected)
            .fold(0, |difference, (a, b)| difference | (a ^ b))
            == 0
}

async fn require_key(State(key): State<Arc<str>>, request: Request, next: Next) -> Response {
    let is_allowed = request
        .headers()
        .get(AUTHORIZATION)
        .and_then(|header| header.as_bytes().strip_prefix(b"Bearer "))
        .is_some_and(|given| is_same_key(given, key.as_bytes()));
    if is_allowed {
        next.run(request).await
    } else {
        StatusCode::UNAUTHORIZED.into_response()
    }
}

fn router(library: Library, key: &str, stop: CancellationToken) -> Router {
    let config = StreamableHttpServerConfig::default()
        .with_legacy_session_mode(false)
        .with_json_response(true)
        .with_max_request_body_bytes(MAX_BODY)
        .enforce_origin_validation()
        .with_cancellation_token(stop);
    let service = StreamableHttpService::new(
        move || Ok(library.clone()),
        Arc::new(LocalSessionManager::default()),
        config,
    );
    Router::new()
        .nest_service("/mcp", service)
        .layer(middleware::from_fn_with_state(
            Arc::<str>::from(key),
            require_key,
        ))
}

struct Running {
    stop: CancellationToken,
    task: JoinHandle<()>,
}

impl Running {
    fn start(listener: TcpListener, library: Library, key: &str) -> Self {
        let stop = CancellationToken::new();
        let app = router(library, key, stop.clone());
        let stopped = stop.clone().cancelled_owned();
        let task = tokio::spawn(async move {
            let server = axum::serve(listener, app).with_graceful_shutdown(stopped);
            if let Err(error) = server.await {
                log::error!("the MCP server stopped: {error}");
            }
        });
        Self { stop, task }
    }

    async fn stop(mut self) {
        self.stop.cancel();
        if tokio::time::timeout(Duration::from_secs(2), &mut self.task)
            .await
            .is_err()
        {
            self.task.abort();
            let _ = self.task.await;
        }
    }
}

#[derive(Default)]
pub struct Mcp {
    running: AsyncMutex<Option<Running>>,
    pending: Arc<Mutex<HashMap<u64, oneshot::Sender<Answer>>>>,
    next_id: Arc<AtomicU64>,
}

#[derive(Clone, Serialize)]
struct ToolRequest {
    id: u64,
    tool: String,
    arguments: Value,
}

impl Mcp {
    fn bridge_to(&self, app: AppHandle) -> Bridge {
        let pending = self.pending.clone();
        let next_id = self.next_id.clone();
        Arc::new(move |tool, arguments| {
            let (app, pending) = (app.clone(), pending.clone());
            let id = next_id.fetch_add(1, Ordering::Relaxed);
            Box::pin(async move {
                let (sender, receiver) = oneshot::channel();
                pending.lock().unwrap().insert(id, sender);
                let request = ToolRequest {
                    id,
                    tool,
                    arguments,
                };
                let answer = if app.emit_to("main", REQUEST_EVENT, request).is_ok() {
                    tokio::time::timeout(ANSWER_TIMEOUT, receiver).await.ok()
                } else {
                    None
                };
                pending.lock().unwrap().remove(&id);
                match answer {
                    Some(Ok(answer)) => answer,
                    _ => Err("Vee did not answer. Check that the app is open and ready".into()),
                }
            })
        })
    }
}

#[tauri::command]
pub async fn mcp_start(
    app: AppHandle,
    mcp: TauriState<'_, Mcp>,
    key: String,
    tools: Vec<Tool>,
) -> Result<(), String> {
    if key.len() < MIN_KEY_LENGTH {
        return Err("weakKey".into());
    }
    let mut running = mcp.running.lock().await;
    if let Some(previous) = running.take() {
        previous.stop().await;
    }
    let listener = TcpListener::bind(ADDRESS)
        .await
        .map_err(|_| "portInUse".to_string())?;
    let library = Library {
        tools: Arc::new(tools),
        bridge: mcp.bridge_to(app),
    };
    *running = Some(Running::start(listener, library, &key));
    Ok(())
}

#[tauri::command]
pub async fn mcp_stop(mcp: TauriState<'_, Mcp>) -> Result<(), String> {
    if let Some(running) = mcp.running.lock().await.take() {
        running.stop().await;
    }
    Ok(())
}

#[tauri::command]
pub fn mcp_answer(mcp: TauriState<'_, Mcp>, id: u64, result: Option<Value>, error: Option<String>) {
    if let Some(sender) = mcp.pending.lock().unwrap().remove(&id) {
        let answer = match error {
            Some(error) => Err(error),
            None => Ok(result.unwrap_or(Value::Null)),
        };
        let _ = sender.send(answer);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use tokio::io::{AsyncReadExt, AsyncWriteExt};
    use tokio::net::TcpStream;

    const KEY: &str = "vee_sk_0123456789abcdef0123456789abcdef";

    async fn serve() -> (Running, u16) {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        let port = listener.local_addr().unwrap().port();
        let tools = serde_json::from_value(json!([
            { "name": "echo", "inputSchema": { "type": "object" } },
            { "name": "fail", "inputSchema": { "type": "object" } }
        ]))
        .unwrap();
        let bridge: Bridge = Arc::new(|tool, arguments| {
            Box::pin(async move {
                match tool.as_str() {
                    "echo" => Ok(arguments),
                    _ => Err("it failed".into()),
                }
            })
        });
        let library = Library {
            tools: Arc::new(tools),
            bridge,
        };
        (Running::start(listener, library, KEY), port)
    }

    async fn post(port: u16, headers: &str, method: &str, params: Value) -> (u16, String) {
        let body =
            json!({ "jsonrpc": "2.0", "id": 1, "method": method, "params": params }).to_string();
        let host = if headers.contains("Host:") {
            String::new()
        } else {
            format!("Host: 127.0.0.1:{port}\r\n")
        };
        let request = format!(
            "POST /mcp HTTP/1.1\r\n{host}{headers}Content-Type: application/json\r\nAccept: application/json, text/event-stream\r\nConnection: close\r\nContent-Length: {}\r\n\r\n{body}",
            body.len()
        );
        let mut stream = TcpStream::connect(("127.0.0.1", port)).await.unwrap();
        stream.write_all(request.as_bytes()).await.unwrap();
        let mut response = String::new();
        stream.read_to_string(&mut response).await.unwrap();
        let status = response[9..12].parse().unwrap();
        (status, response)
    }

    fn with_key() -> String {
        format!("Authorization: Bearer {KEY}\r\n")
    }

    #[tokio::test]
    async fn denies_requests_without_the_exact_key() {
        let (server, port) = serve().await;
        for headers in [
            String::new(),
            "Authorization: Bearer \r\n".into(),
            "Authorization: Bearer vee_sk_wrong\r\n".into(),
            format!("Authorization: Bearer {KEY}0\r\n"),
            format!("Authorization: Basic {KEY}\r\n"),
            format!("X-Key: {KEY}\r\n"),
        ] {
            let (status, response) = post(port, &headers, "tools/list", json!({})).await;
            assert_eq!(status, 401, "{headers}");
            assert!(!response.contains("echo"));
        }
        server.stop().await;
    }

    #[tokio::test]
    async fn denies_web_pages_even_with_the_key() {
        let (server, port) = serve().await;
        for header in [
            "Host: evil.example\r\n",
            "Origin: https://evil.example\r\n",
            "Origin: null\r\n",
        ] {
            let headers = format!("{}{header}", with_key());
            let (status, _) = post(port, &headers, "tools/list", json!({})).await;
            assert_eq!(status, 403, "{header}");
        }
        server.stop().await;
    }

    #[tokio::test]
    async fn lists_and_calls_tools_with_the_key() {
        let (server, port) = serve().await;

        let (status, response) = post(port, &with_key(), "tools/list", json!({})).await;
        assert_eq!(status, 200, "{response}");
        assert!(response.contains("\"echo\""), "{response}");

        let call = json!({ "name": "echo", "arguments": { "title": "Arrival" } });
        let (_, response) = post(port, &with_key(), "tools/call", call).await;
        assert!(response.contains("Arrival"), "{response}");

        let call = json!({ "name": "fail", "arguments": {} });
        let (_, response) = post(port, &with_key(), "tools/call", call).await;
        assert!(response.contains("it failed"), "{response}");
        assert!(response.contains("\"isError\":true"), "{response}");

        let call = json!({ "name": "delete_everything", "arguments": {} });
        let (_, response) = post(port, &with_key(), "tools/call", call).await;
        assert!(response.contains("Unknown tool"), "{response}");
        server.stop().await;
    }

    #[tokio::test]
    async fn frees_the_port_when_it_stops() {
        let (server, port) = serve().await;

        server.stop().await;

        assert!(TcpListener::bind(("127.0.0.1", port)).await.is_ok());
    }
}
