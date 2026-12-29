"use client";

import { useEffect, useRef } from "react";

import type { IItem } from "@/core/models/items";
import {
  showWindow,
  syncShortcuts,
  watchPlayRequests,
} from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";

/** Keeps the shortcuts of Windows with the title and the icon the games have now. When the library does not open, a shortcut brings the window to show why. */
export function useShortcutsProvider() {
  const { account, items } = useApp();
  const before = useRef<IItem[] | null>(null);
  const isReady = items.status === "ready";
  const isStuck =
    account.status === "error" ||
    items.status === "error" ||
    (account.status === "ready" && account.data === null);

  useEffect(() => {
    if (!isReady) return;
    void syncShortcuts(items.data, before.current);
    before.current = items.data;
  }, [isReady, items.data]);

  useEffect(() => {
    if (!isStuck) return;
    return watchPlayRequests(() => void showWindow());
  }, [isStuck]);
}
