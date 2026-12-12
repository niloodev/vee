"use client";

import { useEffect, useState } from "react";

import type { IItem, IMediaItem } from "@/core/models/items";
import {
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

import type { ItemDetailPageProps } from "./ItemDetailPage.types";

export function useItemDetailPage({ item }: ItemDetailPageProps) {
  const { upsertItem, removeItem, openItem, openEditor, setMonthMinutes } =
    useApp();
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLTextAreaElement;
      const covered = document.querySelector("[role=dialog]") !== null;
      if (event.key === "Escape" && !typing && !covered) openItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openItem]);

  const save = async (next: IItem) => {
    setError(null);
    const result = await changeItem({ item: next, upsertItem });
    if (!result.ok) setError(result.error);
  };

  const track = async (step: (current: IMediaItem) => IMediaItem) => {
    if (item.domain !== "media") return;
    setError(null);
    const result = await trackProgress({
      item,
      next: step(item),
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
    error,
    isDeleting,
    back: () => openItem(null),
    edit: () => openEditor(item.id ?? null),
    patch: (change: Partial<IItem>) => save({ ...item, ...change } as IItem),
    trackEpisodes: (episodes: number) =>
      track((current) => stepEpisodes(current, episodes)),
    trackMinutes: (minutes: number) =>
      track((current) => stepMinutes(current, minutes)),
    finish: () => track(finishFilm),
    changeStatus: (status: string) => save(withStatus(item, status)),
    toggleArchive: () =>
      save(
        item.status === "archived"
          ? restoreItem(item)
          : withStatus(item, "archived"),
      ),
    askToDelete: () => setIsDeleting(true),
    cancelDelete: () => setIsDeleting(false),
    confirmDelete,
  };
}
