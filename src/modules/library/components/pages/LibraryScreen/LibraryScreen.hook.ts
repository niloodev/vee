"use client";

import { useApp } from "@/modules/shell/store/appSlice";

import type { LibraryPageProps } from "../LibraryPage/LibraryPage.types";

export function useLibraryScreen({ config }: LibraryPageProps) {
  const { items, library, closeEditor } = useApp();

  const find = (id: number | null) =>
    items.data.find((item) => item.id === id && item.domain === config.domain);

  return {
    openItem:
      library.openItemId === null ? undefined : find(library.openItemId),
    editor: library.editor && { item: find(library.editor.itemId) },
    closeEditor,
  };
}
