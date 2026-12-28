import { afterEach, describe, expect, it, vi } from "vitest";

const open = async (lang: string) => {
  vi.resetModules();
  document.documentElement.lang = lang;
  return {
    ...(await import("./language")),
    ...(await import("./site")),
  };
};
afterEach(() => {
  document.documentElement.lang = "";
});

describe("the language of the page", () => {
  it("is Portuguese in its own address", async () => {
    const { say, decimal, PLACES } = await open("pt-BR");
    expect(say("Download", "Baixar")).toBe("Baixar");
    expect(decimal(17.94)).toBe("17,9");
    expect(PLACES.download).toBe("baixar");
  });

  it("is English in the main address", async () => {
    const { say, decimal, PLACES } = await open("en");
    expect(say("Download", "Baixar")).toBe("Download");
    expect(decimal(17.94)).toBe("17.9");
    expect(PLACES.download).toBe("download");
  });

  it("never gives two parts of the page the same address", async () => {
    for (const lang of ["pt-BR", "en"]) {
      const places = Object.values((await open(lang)).PLACES);
      expect(new Set(places).size).toBe(places.length);
    }
  });
});
