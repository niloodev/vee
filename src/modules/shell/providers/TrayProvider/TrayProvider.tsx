"use client";

import { useTrayProvider } from "./TrayProvider.hook";
import type { TrayProviderProps } from "./TrayProvider.types";

export function TrayProvider({ children }: TrayProviderProps) {
  useTrayProvider();

  return <>{children}</>;
}
