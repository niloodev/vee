import type { StateCreator } from "zustand";

import type { AppStore } from "@/modules/shell/store/appSlice";

import type { McpSlice } from "./mcpSlice.types";

export const createMcpSlice: StateCreator<AppStore, [], [], McpSlice> = (
  set,
) => ({
  mcp: { status: "off" },
  setMcp: (mcp) => set(() => ({ mcp })),
});
