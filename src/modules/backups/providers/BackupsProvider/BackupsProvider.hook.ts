"use client";

import { toast } from "@niloodev/frog-ui";
import { useEffect, useEffectEvent, useRef } from "react";

import { DATA_TAB } from "@/modules/backups/backups.constants";
import { isCopyDue } from "@/modules/backups/backups.utils";
import {
  copyLibrary,
  loadBackupFolder,
  takeRestored,
} from "@/modules/backups/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import { LOOK_EVERY } from "./BackupsProvider.constants";
import { messages } from "./BackupsProvider.messages";

/** Copies the library to the chosen folder once a day while the app is open. A failure is told once, until a copy works again. */
export function useBackupsProvider() {
  const t = useText();
  const store = useAppStore();
  const { account, items, backups, ui } = useApp();
  const isFailing = useRef(false);
  const notice = useRef<number | null>(null);
  const folder = backups.folder?.folder;
  const lastCopyAt = backups.folder?.lastCopyAt;
  const isReady = account.data !== null && items.status === "ready";
  const isInSight = ui.accountModalOpen && ui.accountTab === DATA_TAB;

  const tellFailure = (error: Message) => {
    const { ui: now, openAccountTab } = store.getState();
    if (now.accountModalOpen && now.accountTab === DATA_TAB) return;
    notice.current = toast({
      title: t(messages.failed),
      description: t(error),
      tone: "danger",
      action: {
        label: t(messages.see),
        onClick: () => openAccountTab(DATA_TAB),
      },
    });
  };

  const look = useEffectEvent(async () => {
    // The second turn is for a folder chosen while a copy to another one was running.
    for (let turn = 0; turn < 2; turn += 1) {
      const { backups: latest, items: library } = store.getState();
      // Copies of an empty library would push the good ones out of the folder, as after setting up a computer again.
      if (!latest.folder || library.data.length === 0) return;
      if (!isCopyDue(latest.folder)) return;

      const result = await copyLibrary(store);
      const isNews = !result.ok && !isFailing.current;
      isFailing.current = !result.ok;
      if (!result.ok) {
        if (isNews) tellFailure(result.error);
        return;
      }
    }
  });

  const tellRestored = useEffectEvent(() => {
    const restored = takeRestored();
    if (!restored) return;
    toast({
      title: t(messages.restored),
      description: restored.hadLibrary ? t(messages.previous) : undefined,
      tone: "success",
    });
  });

  useEffect(() => {
    void loadBackupFolder(store);
  }, [store]);

  useEffect(() => {
    if (isReady) tellRestored();
  }, [isReady]);

  useEffect(() => {
    if (!isReady || !folder) return;
    void look();
    const timer = setInterval(() => void look(), LOOK_EVERY);
    return () => clearInterval(timer);
  }, [isReady, folder]);

  // A copy that worked, whoever asked for it, makes the next failure news again.
  useEffect(() => {
    if (lastCopyAt) isFailing.current = false;
  }, [lastCopyAt]);

  // The notice has nothing left to say over the panel that explains it, nor after a copy.
  useEffect(() => {
    if (notice.current !== null && (isInSight || lastCopyAt)) {
      toast.dismiss(notice.current);
      notice.current = null;
    }
  }, [isInSight, lastCopyAt]);
}
