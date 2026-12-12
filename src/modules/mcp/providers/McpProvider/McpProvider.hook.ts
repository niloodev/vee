"use client";

import { useEffect } from "react";

import { startServer, stopServer } from "@/core/controllers/mcp";
import { runTool, toDefinitions } from "@/modules/mcp/tools";
import { useApp } from "@/modules/shell/store/appSlice";

let lastChange: Promise<unknown> = Promise.resolve();

const inOrder = (change: () => Promise<void>) => {
  lastChange = lastChange.then(change, change);
};

/** Keeps the MCP server running while it is enabled in the saved account and the library is loaded. */
export function useMcpProvider() {
  const { account, items, setMcp, upsertItem, setMonthMinutes } = useApp();
  const isReady = items.status === "ready";
  const isEnabled = account.data?.mcpEnabled ?? false;
  const key = account.data?.mcpKey ?? "";

  useEffect(() => {
    if (!isReady || !isEnabled || !key) return;
    let active = true;
    const show = (mcp: Parameters<typeof setMcp>[0]) => {
      if (active) setMcp(mcp);
    };

    inOrder(async () => {
      if (!active) return;
      show({ status: "starting" });
      const result = await startServer(key, toDefinitions(), (request) =>
        runTool(request.tool, request.arguments, {
          upsertItem,
          setMonthMinutes,
        }),
      );
      show(
        "error" in result
          ? { status: "error", error: result.error }
          : { status: "running" },
      );
    });

    return () => {
      active = false;
      inOrder(async () => {
        const result = await stopServer();
        setMcp(
          "error" in result
            ? { status: "error", error: result.error }
            : { status: "off" },
        );
      });
    };
  }, [isReady, isEnabled, key, setMcp, upsertItem, setMonthMinutes]);
}
