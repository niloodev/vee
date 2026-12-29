"use client";

import type { DataColumn } from "@niloodev/frog-ui";
import { useEffect, useMemo, useRef, useState } from "react";

import type { BackupFile } from "@/core/models/backup";
import {
  checkBackup,
  chooseBackupFile,
  findBackups,
  restoreBackup,
} from "@/modules/backups/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import { messages } from "./RestoreDialog.messages";
import type { BackupList, RestoreStep } from "./RestoreDialog.types";
import { originOf, sizeOf, whenOf } from "./RestoreDialog.utils";

const NO_FILES: BackupFile[] = [];

export function useRestoreDialog() {
  const t = useText();
  const store = useAppStore();
  const { account, items, backups } = useApp();
  const [list, setList] = useState<BackupList>({ status: "loading" });
  const [step, setStep] = useState<RestoreStep>({ name: "choosing" });
  const isBusy = useRef(false);
  const chooseFileRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    findBackups(store).then((result) => {
      if (!active) return;
      setList(
        result.ok
          ? { status: "ready", files: result.files }
          : { status: "error", error: result.error },
      );
    });
    return () => {
      active = false;
    };
  }, [store]);

  // Without backups to list, the table goes away, and the focus it had with it.
  useEffect(() => {
    if (list.status === "loading") return;
    const { activeElement } = document;
    if (activeElement === null || activeElement === document.body)
      chooseFileRef.current?.focus();
  }, [list.status]);

  /** One at a time: the answer about a backup must not show up over the one of another. */
  const alone = async (work: () => Promise<void>) => {
    if (isBusy.current) return;
    isBusy.current = true;
    try {
      await work();
    } finally {
      isBusy.current = false;
    }
  };

  const check = async (file: BackupFile, isPicked: boolean) => {
    setStep({ name: "checking", isPicked });
    const result = await checkBackup(file);
    setStep(
      result.ok
        ? { name: "confirming", file, contents: result.contents }
        : { name: "choosing", error: result.error },
    );
  };

  const openBackup = (file: BackupFile) => alone(() => check(file, false));

  const chooseFile = () =>
    alone(async () => {
      const result = await chooseBackupFile();
      if (!result.ok) setStep({ name: "choosing", error: result.error });
      else if (result.file) await check(result.file, true);
    });

  const restore = async () => {
    if (step.name !== "confirming") return;
    const result = await restoreBackup(store, step.file);
    if (!result.ok) setStep({ name: "choosing", error: result.error });
  };

  const columns = useMemo<DataColumn<BackupFile>[]>(
    () => [
      {
        id: "when",
        label: t(messages.when),
        value: (file) => t(whenOf(file)),
        overflow: "wrap",
        width: "17rem",
      },
      {
        id: "origin",
        label: t(messages.origin),
        value: (file) => t(originOf(file)),
        overflow: "truncate",
        width: "15rem",
      },
      {
        id: "size",
        label: t(messages.size),
        value: (file) => t(sizeOf(file)),
        align: "end",
        width: "6rem",
      },
    ],
    [t],
  );

  const files = list.status === "ready" ? list.files : NO_FILES;
  const played = items.data.filter(({ domain }) => domain === "games").length;

  return {
    step,
    files,
    columns,
    errors: [
      list.status === "error" ? list.error : null,
      step.name === "choosing" ? step.error : null,
    ].filter((error) => error != null),
    isLoading: list.status === "loading",
    hasFiles: files.length > 0,
    isEmpty: list.status === "ready" && files.length === 0,
    isFolderGone: backups.folder !== null && !backups.folder.isThere,
    isChecking: step.name === "checking",
    isCheckingPicked: step.name === "checking" && step.isPicked,
    /** What the backup takes the place of, or null on the first use. */
    current: account.data && {
      media: items.data.length - played,
      games: played,
    },
    chooseFileRef,
    openBackup,
    chooseFile,
    restore,
    /** The confirmation also closes by itself when its work ends, and an error is already in place by then. */
    giveUp: () =>
      setStep((now) =>
        now.name === "confirming" ? { name: "choosing" } : now,
      ),
    labels: { loading: t(messages.loading) },
  };
}
