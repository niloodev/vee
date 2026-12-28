export type Language = "pt" | "en";

/** Every address has a single language, so it is known before anything is drawn: from the page in the browser, and from the import of `scripts/prerender.mjs` at build time. */
export const LANGUAGE: Language = (
  typeof document === "undefined"
    ? new URL(import.meta.url).searchParams.has("pt")
    : document.documentElement.lang === "pt-BR"
)
  ? "pt"
  : "en";
export const say = <T>(english: T, portuguese: T): T =>
  LANGUAGE === "en" ? english : portuguese;

export const PATHS: Record<Language, string> = { en: "", pt: "pt/" };
