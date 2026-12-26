"use client";

import { useIntegrationsProvider } from "./IntegrationsProvider.hook";
import type { IntegrationsProviderProps } from "./IntegrationsProvider.types";

export function IntegrationsProvider({ children }: IntegrationsProviderProps) {
  useIntegrationsProvider();

  return <>{children}</>;
}
