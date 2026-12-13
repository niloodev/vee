import { describe, expect, it } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { IMediaItem } from "@/core/models/items";
import { untranslated } from "@/shared/i18n";

import {
  countOf,
  formatLastPlayed,
  formatNumber,
  ITEM_NOUN,
  typeTab,
} from "./library.utils";

const now = new Date(2026, 11, 12, 9, 0);
const at = (day: number, hour = 23) =>
  new Date(2026, 11, day, hour).toISOString();

describe("formatLastPlayed", () => {
  it.each([
    [at(12, 1), "today"],
    [at(11), "yesterday"],
    [at(2), "10 days ago"],
    [new Date(2026, 9, 5).toISOString(), "Oct 5, 2026"],
    ["2 days ago", "2 days ago"],
  ])("describes %s", (lastPlayed, text) => {
    expect(formatLastPlayed(lastPlayed, now).en).toBe(text);
  });
});

describe("text in Portuguese", () => {
  it("writes days, dates, numbers and plurals the local way", () => {
    expect(formatLastPlayed(at(11), now)["pt-BR"]).toBe("ontem");
    expect(formatLastPlayed(at(2), now)["pt-BR"]).toBe("há 10 dias");
    expect(
      formatLastPlayed(new Date(2026, 9, 5).toISOString(), now)["pt-BR"],
    ).toBe("5 de out. de 2026");
    expect(formatNumber(4.5, 1)["pt-BR"]).toBe("4,5");
    expect(countOf(1, ITEM_NOUN)["pt-BR"]).toBe("1 item");
    expect(countOf(0, ITEM_NOUN)["pt-BR"]).toBe("0 itens");
  });
});

describe("typeTab", () => {
  const film = itemsSeed.find((item) => item.domain === "media") as IMediaItem;
  const tab = typeTab(film.type, untranslated("Type"));

  it("lists the titles of the type that are not archived", () => {
    expect(tab.matches({ ...film, status: "watching" })).toBe(true);
    expect(tab.matches({ ...film, status: "archived" })).toBe(false);
  });
});
