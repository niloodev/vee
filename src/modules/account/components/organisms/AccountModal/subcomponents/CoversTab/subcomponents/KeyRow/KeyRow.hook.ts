"use client";

import { toast } from "@niloodev/frog-ui";
import { useRef, useState } from "react";

import { saveCoverKey } from "@/modules/account/services";
import type { KeyGuide } from "@/modules/integrations/integrations.types";
import { checkCoverKey, openCoverKeyPage } from "@/modules/library/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import { useOpenState } from "@/shared/hooks";
import { useText } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import { messages } from "./KeyRow.messages";
import type { KeyRowProps } from "./KeyRow.types";

export function useKeyRow({ info, onSaved }: KeyRowProps) {
  const t = useText();
  const { account } = useApp();
  const store = useAppStore();
  const [isRemoving, setIsRemoving] = useState(false);
  const dialog = useOpenState();
  const addRef = useRef<HTMLButtonElement>(null);
  const { source, field, name, steps, maxLength, pattern } = info;

  /** Saved right away, without the rest of the form: there may be changes the person did not save. */
  const save = async (key: string) => {
    const error = await saveCoverKey(store, field, key);
    if (error) return error;
    onSaved(field, key);
    if (key) toast({ title: t(messages.saved(name)), tone: "success" });
    return null;
  };

  const fail = (error: Message) => toast({ title: t(error), tone: "danger" });

  const undo = async (key: string) => {
    const error = await save(key);
    if (error) fail(error);
  };

  const guide: KeyGuide = {
    name,
    steps,
    maxLength,
    pattern,
    openPage: () => openCoverKeyPage(source),
    check: (key) => checkCoverKey(source, key),
  };

  return {
    guide,
    addRef,
    hasKey: Boolean(account.data?.[field]),
    isRemoving,
    isAsking: dialog.isOpen,
    ask: dialog.open,
    close: dialog.close,
    save,
    remove: async () => {
      const key = account.data?.[field] ?? "";
      setIsRemoving(true);
      const error = await save("");
      setIsRemoving(false);
      if (error) {
        fail(error);
        return;
      }
      addRef.current?.focus();
      toast({
        title: t(messages.removed(name)),
        action: { label: t(messages.undo), onClick: () => void undo(key) },
      });
    },
  };
}
