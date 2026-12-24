"use client";

import { useUpdatesProvider } from "./UpdatesProvider.hook";
import type { UpdatesProviderProps } from "./UpdatesProvider.types";

export function UpdatesProvider({ children }: UpdatesProviderProps) {
  useUpdatesProvider();

  return <>{children}</>;
}
