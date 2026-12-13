import type { LanguagePreference, Locale, Message } from "./i18n.types";

export const message = (en: string, ptBR: string): Message => ({
  en,
  "pt-BR": ptBR,
});

/** Builds a text that depends on the language itself, like a date or a number. */
export const perLocale = (build: (locale: Locale) => string): Message => ({
  en: build("en"),
  "pt-BR": build("pt-BR"),
});

/** Wraps a text that is the same in every language, like a title typed by the person. */
export const untranslated = (text: string) => perLocale(() => text);

export const resolveLocale = (
  preference: LanguagePreference,
  systemLanguage: string,
): Locale => {
  if (preference) return preference;
  return /^pt\b/i.test(systemLanguage) ? "pt-BR" : "en";
};
