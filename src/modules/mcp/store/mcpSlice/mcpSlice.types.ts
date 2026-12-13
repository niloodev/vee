import type { Message } from "@/shared/i18n";

export type McpState =
  | { status: "off" }
  | { status: "starting" }
  | { status: "running" }
  | { status: "error"; error: Message };

export interface McpSlice {
  mcp: McpState;
  setMcp: (mcp: McpState) => void;
}
