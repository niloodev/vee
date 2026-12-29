"use client";

import { useBackupsProvider } from "./BackupsProvider.hook";
import type { BackupsProviderProps } from "./BackupsProvider.types";

export function BackupsProvider({ children }: BackupsProviderProps) {
  useBackupsProvider();

  return <>{children}</>;
}
