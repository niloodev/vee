"use client";

import { useState } from "react";

import type { IItem } from "@/core/models/items";
import { applyChanges, createBlankItem } from "@/modules/library/rules";
import { addItem, changeItem } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";
import type { DomainId } from "@/shared/types";

import { GENRE_SUGGESTIONS } from "./ItemEditor.constants";
import { messages } from "./ItemEditor.messages";
import type { ItemEditorProps } from "./ItemEditor.types";

const dialogLabelOf = (domain: DomainId, isEditing: boolean) => {
  if (domain === "games")
    return isEditing ? messages.editGame : messages.addGame;
  return isEditing ? messages.editTitle : messages.addTitle;
};

/** A genre is stored as it was typed, so a suggestion counts as used in any language. */
const isTagged = (genre: Message, tags: string[]) =>
  Object.values(genre).some((name) =>
    tags.some((tag) => tag.toLowerCase() === name.toLowerCase()),
  );

export function useItemEditor({ domain, item, onClose }: ItemEditorProps) {
  const { upsertItem, openItem } = useApp();
  const [initial] = useState<IItem>(() => item ?? createBlankItem(domain));
  const [changes, setChanges] = useState<Partial<IItem>>({});
  const draft = applyChanges(initial, changes);
  const [isSaving, setIsSaving] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<Message | null>(null);

  const change = (update: Partial<IItem>) =>
    setChanges((current) => ({ ...current, ...update }) as Partial<IItem>);

  const save = async () => {
    setIsSaving(true);
    setError(null);
    const result = item?.id
      ? await changeItem({
          id: item.id,
          change: (current) => applyChanges(current, changes),
          upsertItem,
        })
      : await addItem({ item: draft, upsertItem });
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
    dialogLabel: dialogLabelOf(domain, item !== undefined),
    suggestions: GENRE_SUGGESTIONS[domain].filter(
      (genre) => !isTagged(genre, draft.genres),
    ),
    change,
    save,
    error,
    isLeaving,
    canSave: draft.title.trim() !== "" && !isSaving,
    requestClose: () => {
      if (Object.keys(changes).length === 0) onClose();
      else setIsLeaving(true);
    },
    keepEditing: () => setIsLeaving(false),
  };
}
