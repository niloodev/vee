export interface McpToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: object;
  annotations: {
    readOnlyHint: boolean;
    destructiveHint: boolean;
    openWorldHint: boolean;
  };
}

export interface McpRequest {
  id: number;
  tool: string;
  arguments: unknown;
}

export type McpAnswer = { result: unknown } | { error: string };

export interface IMcpModels {
  startServer: (key: string, tools: McpToolDefinition[]) => Promise<void>;
  stopServer: () => Promise<void>;
  listenRequests: (
    answer: (request: McpRequest) => Promise<McpAnswer>,
  ) => Promise<() => void>;
}
