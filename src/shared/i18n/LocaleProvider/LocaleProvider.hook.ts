"use client";

import { useEffect, useSyncExternalStore } from "react";

import type { LanguagePreference } from "../i18n.types";
import { resolveLocale } from "../i18n.utils";

const subscribe = (onChange: () => void) => {
  window.addEventListener("languagechange", onChange);
  return () => window.removeEventListener("languagechange", onChange);
};

export function useLocale(preference: LanguagePreference) {
  const systemLanguage = useSyncExternalStore(
    subscribe,
    () => navigator.language,
    () => "en",
  );
  const locale = resolveLocale(preference, systemLanguage);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return locale;
}
