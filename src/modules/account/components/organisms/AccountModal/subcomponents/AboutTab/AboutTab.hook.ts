"use client";

import { useUpdates } from "@/modules/updates/hooks";
import { updateMessages } from "@/modules/updates/updates.messages";
import type { Message } from "@/shared/i18n";

import { messages } from "./AboutTab.messages";

export function useAboutTab() {
  const { app, state, update, check, openDialog, openReleases } = useUpdates();

  const describe = (): Message => {
    if (update) return updateMessages.available(update.version);
    if (app && !app.canUpdate) return messages.fixedCopy;
    if (state.status === "checking") return updateMessages.checking;
    if (state.status === "current") return updateMessages.current;
    if (app && state.status === "failed") return messages.lastFailed;
    return messages.notChecked;
  };

  return {
    name: app ? messages.version(app.version) : messages.noVersion,
    status: describe(),
    error: state.status === "failed" && !state.update ? state.error : null,
    canUpdate: app?.canUpdate ?? false,
    hasUpdate: update !== null,
    isChecking: state.status === "checking",
    check,
    openDialog,
    openReleases,
  };
}
