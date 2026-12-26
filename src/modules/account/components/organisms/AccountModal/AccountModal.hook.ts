"use client";

import { toast } from "@niloodev/frog-ui";
import { useCallback, useState } from "react";

import type { IAccount } from "@/core/models/account";
import { generateMcpKey } from "@/modules/account/account.utils";
import { updateAccount } from "@/modules/account/services";
import { forgetLinks } from "@/modules/integrations/services";
import { clearLibrary, exportLibrary } from "@/modules/library/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";
import type { LanguagePreference, Message } from "@/shared/i18n";
import { applyAccent, downloadText } from "@/shared/utils";

import { ACCOUNT_TABS, EMPTY_ACCOUNT } from "./AccountModal.constants";
import { messages } from "./AccountModal.messages";
import type { AccountTab } from "./AccountModal.types";

export function useAccountModal() {
  const {
    account,
    items,
    setAccount,
    setItems,
    setMonthMinutes,
    openItem,
    ui,
    closeAccountModal,
    setReplayWelcome,
    setPreviewLanguage,
  } = useApp();
  const store = useAppStore();

  const saved = account.data;
  const [draft, setDraft] = useState<IAccount>(saved ?? EMPTY_ACCOUNT);
  const [tab, setTab] = useState<AccountTab>(
    () => ACCOUNT_TABS.find(({ id }) => id === ui.accountTab)?.id ?? "profile",
  );
  const [leaving, setLeaving] = useState<(() => void) | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const t = useText();

  const notify = useCallback(
    (message: Message) => toast({ title: t(message), tone: "success" }),
    [t],
  );

  const notifyError = useCallback(
    (message: Message) => toast({ title: t(message), tone: "danger" }),
    [t],
  );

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

  const setLanguage = useCallback(
    (language: LanguagePreference) => {
      setField("language", language);
      setPreviewLanguage(language);
    },
    [setField, setPreviewLanguage],
  );

  const restoreSavedLook = useCallback(() => {
    setPreviewLanguage(null);
    applyAccent("media", saved?.mediaColor ?? "");
    applyAccent("games", saved?.gamesColor ?? "");
  }, [saved, setPreviewLanguage]);

  const close = useCallback(() => {
    restoreSavedLook();
    closeAccountModal();
  }, [restoreSavedLook, closeAccountModal]);

  const save = useCallback(async () => {
    setIsSaving(true);
    const result = await updateAccount({ data: draft, setAccount });
    setIsSaving(false);
    if (!result.ok) {
      notifyError(result.error);
      return;
    }
    setDraft(result.account);
    setPreviewLanguage(null);
    notify(messages.saved);
  }, [draft, setAccount, setPreviewLanguage, notify, notifyError]);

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
    notify(messages.newKey);
  }, [setField, notify]);

  const saveExport = useCallback(async () => {
    const result = await exportLibrary(items.data);
    if (!result.ok) {
      notifyError(result.error);
      return;
    }
    const day = new Date().toISOString().slice(0, 10);
    downloadText(`vee-export-${day}.json`, result.content, "application/json");
    notify(messages.exported);
  }, [items.data, notify, notifyError]);

  const clearItems = useCallback(async () => {
    const result = await clearLibrary({ setItems, setMonthMinutes });
    if (!result.ok) {
      notifyError(result.error);
      return;
    }
    await forgetLinks(store);
    openItem(null);
    notify(messages.cleared);
  }, [store, setItems, setMonthMinutes, openItem, notify, notifyError]);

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
    hasChanges,
    tab,
    selectTab: (value: string) => {
      const picked = ACCOUNT_TABS.find((item) => item.id === value);
      if (picked) setTab(picked.id);
    },
    isSaving,
    setField,
    setAccent,
    setLanguage,
    toggleMcp,
    regenKey,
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
