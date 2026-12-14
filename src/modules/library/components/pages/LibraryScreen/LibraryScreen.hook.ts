"use client";

import { useEffect, useRef } from "react";

import { useApp } from "@/modules/shell/store/appSlice";

import type { LibraryScreenProps } from "./LibraryScreen.types";

const focusOpener = (id: number | undefined) => {
  const opener = document.querySelector<HTMLElement>(
    `[data-open-item="${id}"]`,
  );
  const target =
    opener?.closest<HTMLElement>("button") ??
    opener?.querySelector<HTMLElement>("button");
  target?.focus();
};

export function useLibraryScreen({ config }: LibraryScreenProps) {
  const { items, library, closeEditor } = useApp();

  const find = (id: number | null) =>
    items.data.find((item) => item.id === id && item.domain === config.domain);

  const openItem =
    library.openItemId === null ? undefined : find(library.openItemId);
  const openId = openItem?.id;
  const lastOpenId = useRef<number>(undefined);

  useEffect(() => {
    if (openId === undefined && document.activeElement === document.body)
      focusOpener(lastOpenId.current);
    lastOpenId.current = openId;
  }, [openId]);

  return {
    openItem,
    editor: library.editor && { item: find(library.editor.itemId) },
    closeEditor,
  };
}
