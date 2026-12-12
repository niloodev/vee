"use client";

import { useState } from "react";

import type { IItem } from "@/core/models/items";
import { changeStatus, createBlankItem } from "@/modules/library/rules";
import { addItem, changeItem } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import { LAUNCH_FIELDS } from "./ItemEditor.constants";
import type { ItemEditorProps } from "./ItemEditor.types";

export function useItemEditor({ domain, item, onClose }: ItemEditorProps) {
  const { upsertItem, openItem } = useApp();
  const [initial] = useState<IItem>(() => item ?? createBlankItem(domain));
  const [draft, setDraft] = useState<IItem>(initial);
  const [isSaving, setIsSaving] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = (update: Partial<IItem>) =>
    setDraft((current) =>
      update.status
        ? changeStatus(current, update.status)
        : ({
            ...current,
            ...update,
            ...(LAUNCH_FIELDS.some((field) => field in update) && {
              launcherTrusted: true,
            }),
          } as IItem),
    );

  const save = async () => {
    setIsSaving(true);
    setError(null);
    const result = await (item ? changeItem : addItem)({
      item: draft,
      upsertItem,
    });
    setIsSaving(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    onClose();
    if (!item) openItem(result.item.id ?? null);
  };

  return {
    draft,
    change,
    save,
    error,
    isLeaving,
    canSave: draft.title.trim() !== "" && !isSaving,
    requestClose: () => {
      if (draft === initial) onClose();
      else setIsLeaving(true);
    },
    keepEditing: () => setIsLeaving(false),
  };
}
