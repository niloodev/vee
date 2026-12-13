"use client";

import { createContext, useCallback, useContext } from "react";

import type { Locale, Translate } from "../i18n.types";

export const LocaleContext = createContext<Locale>("en");

/** Returns the function that reads a message in the current language. */
export function useText(): Translate {
  const locale = useContext(LocaleContext);
  return useCallback((message) => message[locale], [locale]);
}
