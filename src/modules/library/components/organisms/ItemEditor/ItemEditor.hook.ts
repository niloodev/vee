"use client";

import { useRef, useState } from "react";

import type { IItem } from "@/core/models/items";
import {
  applyChanges,
  createBlankItem,
  fillGame,
} from "@/modules/library/rules";
import type { FilledFields } from "@/modules/library/rules";
import {
  addItem,
  changeItem,
  findProgramImages,
} from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";
import type { DomainId } from "@/shared/types";

import { GENRE_SUGGESTIONS } from "./ItemEditor.constants";
import { messages } from "./ItemEditor.messages";
import type {
  EditorChanges,
  ItemEditorProps,
  PickedProgram,
} from "./ItemEditor.types";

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
  const [{ changes }, setEdited] = useState<EditorChanges>({
    changes: {},
    filled: {},
  });
  const lastPick = useRef(0);
  const draft = applyChanges(initial, changes);
  const canChooseInstalled =
    draft.domain === "games" &&
    draft.gameType === "Native" &&
    draft.status === "installed";
  const [isSaving, setIsSaving] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<Message | null>(null);

  const change = (update: Partial<IItem>) =>
    setEdited(({ changes, filled }) => ({
      changes: { ...changes, ...update } as Partial<IItem>,
      filled,
    }));

  const fill = (found: FilledFields) =>
    setEdited((current) => {
      const game = applyChanges(initial, current.changes);
      if (game.domain !== "games") return current;
      const update = fillGame(game, found, current.filled);
      return {
        changes: { ...current.changes, ...update } as Partial<IItem>,
        filled: { ...current.filled, ...update },
      };
    });

  const pickProgram = async ({ program, args, name }: PickedProgram) => {
    const pick = ++lastPick.current;
    change({ launcher: program });
    fill({ title: name, launcherArgs: args });
    const images = await findProgramImages(program);
    if (pick === lastPick.current && images.ok)
      fill({ icon: images.icon, cover: images.cover });
  };

  const takeProgramIcon = async () => {
    if (draft.domain !== "games") return;
    setError(null);
    const images = await findProgramImages(draft.launcher);
    if (!images.ok) setError(images.error);
    else if (images.icon) change({ icon: images.icon });
    else setError(messages.noProgramIcon);
  };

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
    pickProgram,
    takeProgramIcon,
    canChooseInstalled,
    hasProgram: canChooseInstalled && draft.launcher !== "",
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
