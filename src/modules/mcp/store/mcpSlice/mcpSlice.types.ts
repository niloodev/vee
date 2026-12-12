export type McpState =
  | { status: "off" }
  | { status: "starting" }
  | { status: "running" }
  | { status: "error"; error: string };

export interface McpSlice {
  mcp: McpState;
  setMcp: (mcp: McpState) => void;
}
