"use client";

import { LocaleProvider } from "@/shared/i18n";

import { useLanguageProvider } from "./LanguageProvider.hook";
import type { LanguageProviderProps } from "./LanguageProvider.types";

export function LanguageProvider({ children }: LanguageProviderProps) {
  const { preference } = useLanguageProvider();

  return <LocaleProvider preference={preference}>{children}</LocaleProvider>;
}
