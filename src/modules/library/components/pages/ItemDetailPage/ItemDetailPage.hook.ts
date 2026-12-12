"use client";

import { useEffect, useState } from "react";

import type { IItem } from "@/core/models/items";
import {
  changeStatus as withStatus,
  restoreItem,
} from "@/modules/library/rules";
import { changeItem, deleteLibraryItem } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

import type { ItemDetailPageProps } from "./ItemDetailPage.types";

export function useItemDetailPage({ item }: ItemDetailPageProps) {
  const { library, ui, upsertItem, removeItem, openItem, openEditor } =
    useApp();
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isCovered =
    library.editor !== null || ui.accountModalOpen || isDeleting;

  useEffect(() => {
    if (isCovered) return;
    const onKey = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLTextAreaElement;
      if (event.key === "Escape" && !typing) openItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isCovered, openItem]);

  const save = async (next: IItem) => {
    setError(null);
    const result = await changeItem({ item: next, upsertItem });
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
