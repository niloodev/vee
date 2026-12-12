"use client";

import { useApp } from "@/modules/shell/store/appSlice";

import type { AccountGateView } from "./AccountGate.types";

export function useAccountGate() {
  const { account, ui, setReplayWelcome } = useApp();

  const resolveView = (): AccountGateView => {
    if (account.status === "error") return "error";
    if (account.data === null || ui.replayWelcome) return "welcome";
    return "app";
  };

  return {
    view: resolveView(),
    finishWelcome: () => setReplayWelcome(false),
    retry: () => window.location.reload(),
  };
}
