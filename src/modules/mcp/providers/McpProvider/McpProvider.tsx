"use client";

import { useMcpProvider } from "./McpProvider.hook";
import type { McpProviderProps } from "./McpProvider.types";

export function McpProvider({ children }: McpProviderProps) {
  useMcpProvider();

  return <>{children}</>;
}
