"use client";

import { useCallback, useRef, useState } from "react";

import type { IAccount } from "@/core/models/account";
import { generateMcpKey } from "@/modules/account/account.utils";
import { updateAccount } from "@/modules/account/services";
import { clearLibrary, exportLibrary } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import { applyAccent, downloadText } from "@/shared/utils";

import { EMPTY_ACCOUNT } from "./AccountModal.constants";
import type { AccountNotice, AccountTab } from "./AccountModal.types";

export function useAccountModal() {
  const {
    account,
    items,
    setAccount,
    setItems,
    setMonthMinutes,
    openItem,
    closeAccountModal,
    setReplayWelcome,
  } = useApp();

  const saved = account.data;
  const [draft, setDraft] = useState<IAccount>(saved ?? EMPTY_ACCOUNT);
  const [tab, setTab] = useState<AccountTab>("profile");
  const [leaving, setLeaving] = useState<(() => void) | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [flash, setFlash] = useState<AccountNotice | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string) => {
    setFlash({ message, tone: "success" });
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 2400);
  }, []);

  const notifyError = useCallback((message: string) => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setFlash({ message, tone: "danger" });
  }, []);

  const setField = useCallback(
    <K extends keyof IAccount>(key: K, value: IAccount[K]) =>
      setDraft((current) => ({ ...current, [key]: value })),
    [],
  );

  const setAccent = useCallback(
    (token: "media" | "games", color: string) => {
      setField(token === "media" ? "mediaColor" : "gamesColor", color);
      applyAccent(token, color);
    },
    [setField],
  );

  const restoreSavedAccents = useCallback(() => {
    applyAccent("media", saved?.mediaColor ?? "");
    applyAccent("games", saved?.gamesColor ?? "");
  }, [saved]);

  const close = useCallback(() => {
    restoreSavedAccents();
    closeAccountModal();
  }, [restoreSavedAccents, closeAccountModal]);

  const save = useCallback(async () => {
    setIsSaving(true);
    const result = await updateAccount({ data: draft, setAccount });
    setIsSaving(false);
    if (!result.ok) {
      notifyError(result.error);
      return;
    }
    setDraft(result.account);
    notify("Settings saved");
  }, [draft, setAccount, notify, notifyError]);

  const toggleMcp = useCallback(
    (enabled: boolean) =>
      setDraft((current) => ({
        ...current,
        mcpEnabled: enabled,
        mcpKey: enabled && !current.mcpKey ? generateMcpKey() : current.mcpKey,
      })),
    [],
  );

  const regenKey = useCallback(() => {
    setField("mcpKey", generateMcpKey());
    notify("New key ready. Save to apply it");
  }, [setField, notify]);

  const copy = useCallback(
    (value: string) => {
      navigator.clipboard.writeText(value).then(
        () => notify("Copied"),
        () => notifyError("Could not copy. Select the text instead"),
      );
    },
    [notify, notifyError],
  );

  const saveExport = useCallback(async () => {
    const result = await exportLibrary(items.data);
    if (!result.ok) {
      notifyError(result.error);
      return;
    }
    const day = new Date().toISOString().slice(0, 10);
    downloadText(`vee-export-${day}.json`, result.content, "application/json");
    notify("Exported to your Downloads folder");
  }, [items.data, notify, notifyError]);

  const clearItems = useCallback(async () => {
    setIsClearing(false);
    const result = await clearLibrary({ setItems, setMonthMinutes });
    if (!result.ok) {
      notifyError(result.error);
      return;
    }
    openItem(null);
    notify("Library cleared");
  }, [setItems, setMonthMinutes, openItem, notify, notifyError]);

  const hasChanges = (Object.keys(draft) as (keyof IAccount)[]).some(
    (key) => draft[key] !== (saved ?? EMPTY_ACCOUNT)[key],
  );

  const leave = (next: () => void) => {
    if (hasChanges) setLeaving(() => next);
    else next();
  };

  const replayWelcome = () => {
    close();
    setReplayWelcome(true);
  };

  return {
    draft,
    tab,
    setTab,
    isSaving,
    flash,
    setField,
    setAccent,
    toggleMcp,
    regenKey,
    copy,
    saveExport,
    importFile,
    setImportFile,
    closeImport: () => setImportFile(null),
    isClearing,
    askToClear: () => setIsClearing(true),
    cancelClear: () => setIsClearing(false),
    clearItems,
    replayWelcome: () => leave(replayWelcome),
    save,
    close: () => leave(close),
    isLeaving: leaving !== null,
    discard: () => leaving?.(),
    stay: () => setLeaving(null),
    itemCount: items.data.length,
  };
}
