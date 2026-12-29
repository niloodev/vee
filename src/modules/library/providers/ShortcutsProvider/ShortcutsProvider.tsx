"use client";

import { useShortcutsProvider } from "./ShortcutsProvider.hook";
import type { ShortcutsProviderProps } from "./ShortcutsProvider.types";

export function ShortcutsProvider({ children }: ShortcutsProviderProps) {
  useShortcutsProvider();

  return <>{children}</>;
}
