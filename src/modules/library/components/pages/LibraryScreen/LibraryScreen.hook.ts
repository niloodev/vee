"use client";

import { useApp } from "@/modules/shell/store/appSlice";

import type { LibraryScreenProps } from "./LibraryScreen.types";

export function useLibraryScreen({ config }: LibraryScreenProps) {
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
