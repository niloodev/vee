import type { LOCALES } from "./i18n.constants";

export type Locale = (typeof LOCALES)[number];

/** A locale picked by the person, or empty to follow the system. */
export type LanguagePreference = Locale | "";

/** One text in every language of the interface. */
export type Message = Readonly<Record<Locale, string>>;

export type Translate = (message: Message) => string;
