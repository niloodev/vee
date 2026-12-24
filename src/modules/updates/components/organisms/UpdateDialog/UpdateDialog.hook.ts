"use client";

import { useEffect, useRef } from "react";

import { useUpdates } from "@/modules/updates/hooks";
import { toNotesSections } from "@/modules/updates/updates.utils";

import { messages } from "./UpdateDialog.messages";

export function useUpdateDialog() {
  const {
    app,
    state,
    update,
    isDialogOpen,
    install,
    cancel,
    closeDialog,
    openReleases,
  } = useUpdates();
  const isDownloading = state.status === "downloading";
  const error = state.status === "failed" ? state.error : null;
  const isInstalling = state.status === "installing";
  const installing = isInstalling ? messages.installing : null;
  const working = isDownloading ? messages.downloading : installing;
  const installRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isInstalling) installRef.current?.focus();
  }, [isInstalling]);

  return {
    isOpen: isDialogOpen && update !== null,
    currentVersion: app?.version ?? "",
    version: update?.version ?? "",
    notes: toNotesSections(update?.notes ?? ""),
    percent: isDownloading ? (state.percent ?? undefined) : undefined,
    error,
    step: working,
    isWorking: working !== null,
    isDownloading,
    isInstalling,
    installRef,
    install,
    openReleases,
    close: () => {
      if (error) cancel();
      closeDialog();
    },
    cancel,
  };
}
