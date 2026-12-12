import { ControllerResult } from "@/core/controllers/controllers.types";
import { McpAnswer, McpRequest, McpToolDefinition } from "@/core/models/mcp";

import { mcpErrors } from "./mcp.errors";

export type McpError = (typeof mcpErrors)[keyof typeof mcpErrors];

export interface IMcpController {
  startServer: (
    key: string,
    tools: McpToolDefinition[],
    answer: (request: McpRequest) => Promise<McpAnswer>,
  ) => Promise<ControllerResult<null, McpError>>;
  stopServer: () => Promise<ControllerResult<null, McpError>>;
}
