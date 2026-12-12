"use client";

import { MCP_URL } from "@/modules/mcp/mcp.constants";
import { useApp } from "@/modules/shell/store/appSlice";

import type { McpTabProps } from "./McpTab.types";

export function useMcpTab({ draft }: Pick<McpTabProps, "draft">) {
  const { account, mcp } = useApp();
  const isSaved =
    account.data?.mcpEnabled === draft.mcpEnabled &&
    account.data.mcpKey === draft.mcpKey;

  return {
    mcp,
    isSaved,
    clientConfig: JSON.stringify(
      {
        mcpServers: {
          vee: {
            type: "http",
            url: MCP_URL,
            headers: { Authorization: `Bearer ${draft.mcpKey}` },
          },
        },
      },
      null,
      2,
    ),
  };
}
