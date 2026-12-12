import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

import { IMcpModels, McpRequest } from "./mcp.types";

const REQUEST_EVENT = "mcp-request";

const startServer: IMcpModels["startServer"] = (key, tools) =>
  invoke("mcp_start", { key, tools });

const stopServer: IMcpModels["stopServer"] = () => invoke("mcp_stop");

const listenRequests: IMcpModels["listenRequests"] = (answer) =>
  listen<McpRequest>(REQUEST_EVENT, async ({ payload }) => {
    await invoke("mcp_answer", { id: payload.id, ...(await answer(payload)) });
  });

export { listenRequests, startServer, stopServer };
