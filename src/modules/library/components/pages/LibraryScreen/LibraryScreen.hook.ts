"use client";

import { useEffect, useRef } from "react";

import { useApp } from "@/modules/shell/store/appSlice";
import { focusItem, focusPageTitle } from "@/shared/utils";

import type { LibraryScreenProps } from "./LibraryScreen.types";

export function useLibraryScreen({ config }: LibraryScreenProps) {
  const { items, library, closeEditor } = useApp();

  const find = (id: number | null) =>
    items.data.find((item) => item.id === id && item.domain === config.domain);

  const openItem =
    library.openItemId === null ? undefined : find(library.openItemId);
  const openId = openItem?.id;
  const lastOpenId = useRef<number>(undefined);

  useEffect(() => {
    const wasOpen = lastOpenId.current;
    if (
      openId === undefined &&
      wasOpen !== undefined &&
      document.activeElement === document.body &&
      !focusItem(wasOpen)
    )
      focusPageTitle();
    lastOpenId.current = openId;
  }, [openId]);

  return {
    openItem,
    editor: library.editor && { item: find(library.editor.itemId) },
    closeEditor,
  };
}
