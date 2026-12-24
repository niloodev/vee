"use client";

import { toast } from "@niloodev/frog-ui";

import {
  cancelUpdate,
  installUpdate,
  lookForUpdate,
  openReleasesPage,
} from "@/modules/updates/services";
import { useApp } from "@/modules/shell/store/appSlice";
import { updateOf } from "@/modules/updates/store/updatesSlice";
import { useText } from "@/shared/i18n";

/** What is known about new versions and what can be done about them, for any screen. */
export function useUpdates() {
  const t = useText();
  const { updates, setUpdateState, setUpdateDialogOpen } = useApp();
  const { app, state, isDialogOpen } = updates;
  const update = updateOf(state);

  const check = async () => {
    setUpdateState({ status: "checking" });
    const result = await lookForUpdate();
    if (!result.ok)
      setUpdateState({ status: "failed", error: result.error, update: null });
    else if (result.update)
      setUpdateState({ status: "available", update: result.update });
    else setUpdateState({ status: "current" });
    return result;
  };

  return {
    app,
    state,
    update,
    isDialogOpen,
    check,
    install: () => update && installUpdate({ update, setUpdateState }),
    cancel: () => update && cancelUpdate({ update, setUpdateState }),
    openDialog: () => setUpdateDialogOpen(true),
    closeDialog: () => setUpdateDialogOpen(false),
    openReleases: async () => {
      const result = await openReleasesPage();
      if (!result.ok) toast({ title: t(result.error), tone: "danger" });
    },
  };
}
