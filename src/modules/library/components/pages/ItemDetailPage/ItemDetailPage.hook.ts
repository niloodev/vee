"use client";

import { useEffect, useRef, useState } from "react";

import type { IItem, IMediaItem } from "@/core/models/items";
import {
  applyChanges,
  changeStatus as withStatus,
  finishFilm,
  restoreItem,
  stepEpisodes,
  stepMinutes,
} from "@/modules/library/rules";
import {
  changeItem,
  deleteLibraryItem,
  trackProgress,
} from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";

import type { ItemDetailPageProps } from "./ItemDetailPage.types";
import { titleSizeOf } from "./ItemDetailPage.utils";

export function useItemDetailPage({ item }: ItemDetailPageProps) {
  const { upsertItem, removeItem, openItem, openEditor, setMonthMinutes } =
    useApp();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState<Message | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => titleRef.current?.focus(), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing =
        event.target instanceof HTMLElement &&
        event.target.matches("input, textarea");
      const covered =
        document.querySelector("[role=dialog], dialog[open]") !== null;
      if (event.key === "Escape" && !typing && !covered) openItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openItem]);

  const save = async (change: (current: IItem) => IItem) => {
    if (!item.id) return;
    setError(null);
    const result = await changeItem({ id: item.id, change, upsertItem });
    if (!result.ok) setError(result.error);
  };

  const track = async (step: (current: IMediaItem) => IMediaItem) => {
    if (!item.id) return;
    setError(null);
    const result = await trackProgress({
      id: item.id,
      step,
      upsertItem,
      setMonthMinutes,
    });
    if (!result.ok) setError(result.error);
  };

  const confirmDelete = async () => {
    setIsDeleting(false);
    if (!item.id) return;
    const result = await deleteLibraryItem({ id: item.id, removeItem });
    if (result.ok) openItem(null);
    else setError(result.error);
  };

  return {
    titleRef,
    titleSize: titleSizeOf(item.title),
    error,
    isDeleting,
    back: () => openItem(null),
    edit: () => openEditor(item.id ?? null),
    patch: (change: Partial<IItem>) =>
      save((current) => applyChanges(current, change)),
    trackEpisodes: (episodes: number) =>
      track((current) => stepEpisodes(current, episodes)),
    trackMinutes: (minutes: number) =>
      track((current) => stepMinutes(current, minutes)),
    finish: () => track(finishFilm),
    changeStatus: (status: string) =>
      save((current) => withStatus(current, status)),
    toggleArchive: () =>
      save((current) =>
        current.status === "archived"
          ? restoreItem(current)
          : withStatus(current, "archived"),
      ),
    askToDelete: () => setIsDeleting(true),
    cancelDelete: () => setIsDeleting(false),
    confirmDelete,
  };
}
