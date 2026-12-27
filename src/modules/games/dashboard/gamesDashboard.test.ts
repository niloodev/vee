import { describe, expect, it } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { IGameItem } from "@/core/models/items";
import type { Translate } from "@/shared/i18n";

import { buildGamesDashboard, toGameCard } from "./gamesDashboard";

const english: Translate = (message) => message.en;
const base = itemsSeed.find((item) => item.domain === "games") as IGameItem;
const game = (id: number, overrides: Partial<IGameItem>): IGameItem => ({
  ...base,
  id,
  ...overrides,
});
const media = itemsSeed.filter((item) => item.domain === "media");

describe("buildGamesDashboard", () => {
  it.each(["en", "pt-BR"] as const)(
    "does not call opening the page and running the game the same in %s",
    (locale) => {
      const label = (launcher: string) =>
        buildGamesDashboard(
          [game(1, { status: "installed", launcher })],
          (message) => message[locale],
        ).featured?.items[0].actionLabel;

      expect(label("steam://run/1")).not.toBe(label(""));
    },
  );

  it("offers an action only when it runs the game", () => {
    const action = (launcher: string) =>
      buildGamesDashboard(
        [game(1, { status: "installed", launcher })],
        (message) => message.en,
      ).featured?.items[0].actionLabel;

    expect(action("steam://run/1")).toBe("Launch");
    expect(action("")).toBeUndefined();
  });

  it("ignores the other domain", () => {
    const { stats } = buildGamesDashboard(
      [...media, game(1, { rating: 4 })],
      english,
    );

    expect(stats.find((stat) => stat.label === "Avg rating")?.value).toBe(
      "4.0",
    );
  });

  it("shows the wide cover in the featured card, or the standing one without it", () => {
    const image = (banner: string) =>
      buildGamesDashboard(
        [game(1, { status: "installed", cover: "cover.png", banner })],
        english,
      ).featured?.items[0].image;

    expect(image("banner.png")).toBe("banner.png");
    expect(image("")).toBe("cover.png");
  });

  it("features installed games only", () => {
    const { featured } = buildGamesDashboard(
      [game(1, { status: "installed" }), game(2, { status: "archived" })],
      english,
    );

    expect(featured?.items.map((item) => item.id)).toEqual([1]);
  });

  it("features the last played games first", () => {
    const { featured } = buildGamesDashboard(
      [
        game(1, { status: "installed", lastPlayed: "" }),
        game(2, { status: "installed", lastPlayed: "2026-01-01T00:00:00Z" }),
        game(3, { status: "installed", lastPlayed: "2026-02-01T00:00:00Z" }),
      ],
      english,
    );

    expect(featured?.items.map((item) => item.id)).toEqual([3, 2, 1]);
  });

  it("marks a game as ready only when installed with a launcher", () => {
    const cards = [
      game(1, { status: "installed", launcher: "steam://run/1" }),
      game(2, { status: "installed", launcher: "" }),
    ].map(toGameCard);

    expect(cards.map((card) => card.ready)).toEqual([true, false]);
  });

  it("tells the platform and the year, and nothing when it knows neither", () => {
    expect(toGameCard(game(1, { platform: "SNES", year: 1995 })).subtitle).toBe(
      "SNES · 1995",
    );
    expect(
      toGameCard(game(1, { platform: "", year: undefined })).subtitle,
    ).toBeUndefined();
  });

  it("does not repeat the platform where the genres go", () => {
    expect(
      toGameCard(game(1, { platform: "PC", genres: [] })).meta,
    ).toBeUndefined();
  });

  it("tells the platform in the list, with the genres when there are any", () => {
    const detail = (genres: string[]) =>
      toGameCard(game(1, { platform: "SNES", genres })).detail;

    expect(detail(["RPG", "Adventure", "Classic"])).toBe(
      "SNES · RPG · Adventure",
    );
    expect(detail([])).toBe("SNES");
  });

  it("leaves the line of the list empty instead of repeating the year", () => {
    const card = toGameCard(game(1, { platform: "", genres: [], year: 2024 }));

    expect(card.detail).toBe("");
  });

  it("has no line in the featured card for a game with nothing to tell", () => {
    const meta = (change: Partial<IGameItem>) =>
      buildGamesDashboard(
        [
          game(1, {
            status: "installed",
            genres: [],
            lastPlayed: "",
            ...change,
          }),
        ],
        english,
      ).featured?.items[0].meta;

    expect(meta({})).toBeUndefined();
    expect(meta({ genres: ["RPG"] })).toEqual({ genres: "RPG" });
  });

  it("averages rated games and skips unrated ones", () => {
    const { stats } = buildGamesDashboard(
      [game(1, { rating: 5 }), game(2, { rating: 4 }), game(3, { rating: 0 })],
      english,
    );

    expect(stats.find((stat) => stat.label === "Avg rating")?.value).toBe(
      "4.5",
    );
  });

  it("handles an empty library", () => {
    const dashboard = buildGamesDashboard([], english);

    expect(dashboard.featured).toBeUndefined();
    expect(dashboard.stats[0].value).toBe(0);
  });
});
