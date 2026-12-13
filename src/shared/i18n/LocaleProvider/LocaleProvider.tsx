"use client";

import { LocaleContext } from "./LocaleProvider.context";
import { useLocale } from "./LocaleProvider.hook";
import type { LocaleProviderProps } from "./LocaleProvider.types";

export function LocaleProvider({ preference, children }: LocaleProviderProps) {
  const locale = useLocale(preference);

  return <LocaleContext value={locale}>{children}</LocaleContext>;
}
