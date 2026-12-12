"use client";

import { useCallback, useRef, useState } from "react";

import { createItem, getItems } from "@/core/controllers/items";
import type { IAccount } from "@/core/models/account";
import type { IItem } from "@/core/models/items";
import { generateMcpKey } from "@/modules/account/account.utils";
import { updateAccount } from "@/modules/account/services";
import { clearLibrary } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import { EMPTY_ACCOUNT } from "./AccountModal.constants";
import type { AccountNotice, AccountTab } from "./AccountModal.types";

const applyAccent = (token: "media" | "games", color: string) => {
  const root = document.documentElement.style;
  if (color) root.setProperty(`--vee-${token}`, color);
  else root.removeProperty(`--vee-${token}`);
};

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
  const [isSaving, setIsSaving] = useState(false);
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
    if (result.ok) notify("Settings saved");
    else notifyError(result.error);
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
    notify("New key generated");
  }, [setField, notify]);

  const copy = useCallback(
    (value: string) => {
      navigator.clipboard?.writeText(value);
      notify("Copied");
    },
    [notify],
  );

  const exportLibrary = useCallback(() => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        account: draft,
        items: items.data,
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `vee-export-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Library exported");
  }, [draft, items.data, notify]);

  const importLibrary = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as { items?: IItem[] };
        const incoming = Array.isArray(parsed.items) ? parsed.items : null;
        if (!incoming) throw new Error("invalid");

        for (const item of incoming) {
          await createItem(item);
        }

        const result = await getItems();
        if (!("error" in result)) setItems(result.payload);
        notify(`Imported ${incoming.length} items`);
      } catch {
        notifyError("Invalid import file");
      }
    },
    [setItems, notify, notifyError],
  );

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

  const replayWelcome = useCallback(() => {
    close();
    setReplayWelcome(true);
  }, [close, setReplayWelcome]);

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
    exportLibrary,
    importLibrary,
    isClearing,
    askToClear: () => setIsClearing(true),
    cancelClear: () => setIsClearing(false),
    clearItems,
    replayWelcome,
    save,
    close,
  };
}
