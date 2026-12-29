"use client";

import { toast } from "@niloodev/frog-ui";
import { useRef, useState } from "react";

import { backupErrors } from "@/core/controllers/backup";
import {
  chooseBackupFolder,
  copyLibrary,
  stopBackups,
} from "@/modules/backups/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";
import { formatMoment } from "@/shared/utils";

import { messages } from "./BackupsPanel.messages";

export function useBackupsPanel() {
  const t = useText();
  const store = useAppStore();
  const { backups } = useApp();
  const { folder, isCopying, error } = backups;
  const chooseRef = useRef<HTMLButtonElement>(null);
  const turnOffRef = useRef<HTMLButtonElement>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isAskingToTurnOff, setIsAskingToTurnOff] = useState(false);

  const describe = () => {
    if (isCopying)
      return { tone: "accent" as const, label: messages.copying, live: true };
    if (error === backupErrors.folderNotRead)
      return { tone: "warning" as const, label: messages.unknown };
    if (!folder) return { tone: "neutral" as const, label: messages.off };
    if (!folder.isThere)
      return { tone: "warning" as const, label: messages.gone };
    return { tone: "success" as const, label: messages.on };
  };

  const describeCopies = () => {
    if (!folder?.isThere) return messages.unseen;
    return folder.lastCopyAt
      ? messages.lastCopy(formatMoment(folder.lastCopyAt))
      : messages.noCopy;
  };

  const copyNow = async () => {
    const result = await copyLibrary(store);
    if (result.ok) toast({ title: t(messages.copied), tone: "success" });
  };

  return {
    folder,
    isCopying,
    error,
    state: describe(),
    copies: describeCopies(),
    chooseRef,
    turnOffRef,
    /** The button that asked is gone once the copies are off. */
    focusAfterDialog: () => turnOffRef.current ?? chooseRef.current,
    choose: () => void chooseBackupFolder(store),
    copyNow: () => void copyNow(),
    isAskingToTurnOff,
    askToTurnOff: () => setIsAskingToTurnOff(true),
    keepOn: () => setIsAskingToTurnOff(false),
    turnOff: () => stopBackups(store),
    isRestoring,
    openRestore: () => setIsRestoring(true),
    closeRestore: () => setIsRestoring(false),
  };
}
