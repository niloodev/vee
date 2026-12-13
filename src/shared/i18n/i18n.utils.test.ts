import { describe, expect, it } from "vitest";

import { resolveLocale } from "./i18n.utils";

describe("resolveLocale", () => {
  it.each([
    ["", "pt-BR", "pt-BR"],
    ["", "pt", "pt-BR"],
    ["", "PT-pt", "pt-BR"],
    ["", "en-US", "en"],
    ["", "es-AR", "en"],
    ["", "", "en"],
    ["en", "pt-BR", "en"],
    ["pt-BR", "en-US", "pt-BR"],
  ] as const)(
    "turns %j on a system in %j into %s",
    (preference, system, locale) => {
      expect(resolveLocale(preference, system)).toBe(locale);
    },
  );
});
