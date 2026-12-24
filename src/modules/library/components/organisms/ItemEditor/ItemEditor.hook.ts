"use client";

import { useRef, useState } from "react";

import type { CoverShape } from "@/core/models/covers";
import type { IItem } from "@/core/models/items";
import { genreKey } from "@/modules/library/browse";
import {
  applyChanges,
  argsForProgram,
  createBlankItem,
  fillGame,
} from "@/modules/library/rules";
import { searchMessages } from "@/modules/library/library.messages";
import { menuIcon } from "@/modules/library/menu";
import type { FilledFields } from "@/modules/library/rules";
import {
  addItem,
  changeItem,
  coverKindOf,
  findProgramImages,
} from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";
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
    tags.some((tag) => genreKey(tag) === genreKey(name)),
  );

export function useItemEditor({ domain, item, onClose }: ItemEditorProps) {
  const t = useText();
  const { upsertItem, openItem } = useApp();
  const [searching, setSearching] = useState<CoverShape | null>(null);
  const [initial] = useState<IItem>(() => item ?? createBlankItem(domain));
  const [{ changes }, setEdited] = useState<EditorChanges>({
    changes: {},
    filled: {},
  });
  const lastRead = useRef(0);
  const [isReading, setIsReading] = useState(false);
  const draft = applyChanges(initial, changes);
  const canChooseInstalled =
    draft.domain === "games" &&
    draft.gameType === "Native" &&
    draft.status === "installed";
  const [isSaving, setIsSaving] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<Message | null>(null);
  const [titleMissing, setTitleMissing] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  const merge = (update: Partial<IItem>) =>
    setEdited(({ changes, filled }) => ({
      changes: { ...changes, ...update } as Partial<IItem>,
      filled: Object.fromEntries(
        Object.entries(filled).filter(([field]) => !(field in update)),
      ),
    }));

  /** Reads the images of a program. Only the last reading counts, and a new launcher or icon cancels it. */
  const readImages = async (program: string) => {
    const reading = ++lastRead.current;
    setIsReading(true);
    setError(null);
    const images = await findProgramImages(program);
    if (reading !== lastRead.current) return null;
    setIsReading(false);
    if (!images.ok) setError(images.error);
    return images.ok ? images : { icon: "", cover: "" };
  };

  const change = (update: Partial<IItem>) => {
    if ("title" in update) setTitleMissing(false);
    if ("launcher" in update || "icon" in update) {
      lastRead.current += 1;
      setIsReading(false);
    }
    merge(update);
  };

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
    if (draft.domain !== "games") return;
    merge({
      launcher: program,
      launcherArgs: argsForProgram(draft, { program, args }),
      launcherTrusted: args === "" ? undefined : false,
    });
    fill({ title: name ?? "" });
    const images = await readImages(program);
    if (images) fill({ icon: images.icon, cover: images.cover });
  };

  const takeProgramIcon = async () => {
    if (draft.domain !== "games") return;
    const images = await readImages(draft.launcher);
    if (images?.icon) merge({ icon: images.icon });
    else if (images) setError((current) => current ?? messages.noProgramIcon);
  };

  const save = async () => {
    if (draft.title.trim() === "") {
      setTitleMissing(true);
      titleRef.current?.focus();
      return;
    }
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

  const hasProgram = canChooseInstalled && draft.launcher !== "";
  const searchEntry = (shape: CoverShape) => ({
    label: t(searchMessages[shape]),
    icon: menuIcon("search"),
    onSelect: () => setSearching(shape),
  });

  return {
    draft,
    titleRef,
    dialogLabel: dialogLabelOf(domain, item !== undefined),
    suggestions: GENRE_SUGGESTIONS[domain].filter(
      (genre) => !isTagged(genre, draft.genres),
    ),
    change,
    searchEntry,
    iconEntries: [
      searchEntry("icon"),
      ...(hasProgram
        ? [
            {
              label: t(messages.programIcon),
              icon: menuIcon("monitor"),
              disabled: isReading,
              onSelect: takeProgramIcon,
            },
          ]
        : []),
    ],
    search: searching && {
      kind: coverKindOf(draft),
      shape: searching,
      title: draft.title,
      onPick: (image: string) => change({ [searching]: image }),
      onClose: () => setSearching(null),
    },
    pickProgram,
    takeProgramIcon,
    isReading,
    canChooseInstalled,
    hasProgram,
    save,
    error,
    isLeaving,
    titleError:
      titleMissing && draft.title.trim() === "" ? messages.titleRequired : null,
    isSaving,
    requestClose: () => {
      if (Object.keys(changes).length === 0) onClose();
      else setIsLeaving(true);
    },
    keepEditing: () => setIsLeaving(false),
  };
}
