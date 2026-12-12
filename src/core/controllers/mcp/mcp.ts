import {
  listenRequests,
  startServer as startServerModel,
  stopServer as stopServerModel,
} from "@/core/models/mcp";

import { mcpErrors } from "./mcp.errors";
import { IMcpController } from "./mcp.types";

let stopListening: (() => void) | null = null;

const silence = () => {
  stopListening?.();
  stopListening = null;
};

export const startServer: IMcpController["startServer"] = async (
  key,
  tools,
  answer,
) => {
  try {
    silence();
    stopListening = await listenRequests(async (request) => {
      try {
        return await answer(request);
      } catch (error) {
        console.error("MCP tool failed:", error);
        return { error: "Vee could not run this tool" };
      }
    });
    await startServerModel(key, tools);
    return { message: "MCP server started", payload: null };
  } catch (error) {
    silence();
    console.error("startServer failed:", error);
    return {
      error: error === "portInUse" ? mcpErrors.portInUse : mcpErrors.notStarted,
    };
  }
};

export const stopServer: IMcpController["stopServer"] = async () => {
  try {
    await stopServerModel();
    silence();
    return { message: "MCP server stopped", payload: null };
  } catch (error) {
    console.error("stopServer failed:", error);
    return { error: mcpErrors.notStopped };
  }
};
