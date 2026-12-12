import { describe, expect, it } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { IGameItem } from "@/core/models/items";

import { buildGamesDashboard } from "./gamesDashboard";

const base = itemsSeed.find((item) => item.domain === "games") as IGameItem;
const game = (id: number, overrides: Partial<IGameItem>): IGameItem => ({
  ...base,
  id,
  ...overrides,
});
const media = itemsSeed.filter((item) => item.domain === "media");

describe("buildGamesDashboard", () => {
  it("ignores media and hides archived games from the grid", () => {
    const { cards, subtitle } = buildGamesDashboard([
      ...media,
      game(1, { status: "installed" }),
      game(2, { status: "archived" }),
    ]);

    expect(cards.map((card) => card.id)).toEqual([1]);
    expect(subtitle).toBe("1 games in your collection");
  });

  it("features installed games only", () => {
    const { featured } = buildGamesDashboard([
      game(1, { status: "installed" }),
      game(2, { status: "archived" }),
    ]);

    expect(featured?.items.map((item) => item.id)).toEqual([1]);
  });

  it("marks a game as ready only when installed with a launcher", () => {
    const { cards } = buildGamesDashboard([
      game(1, { status: "installed", launcher: "steam://run/1" }),
      game(2, { status: "installed", launcher: "" }),
    ]);

    expect(cards.map((card) => card.ready)).toEqual([true, false]);
  });

  it("averages rated games and skips unrated ones", () => {
    const { stats } = buildGamesDashboard([
      game(1, { rating: 5 }),
      game(2, { rating: 4 }),
      game(3, { rating: 0 }),
    ]);

    expect(stats.find((stat) => stat.label === "Avg rating")?.value).toBe(
      "4.5",
    );
  });

  it("handles an empty library", () => {
    const dashboard = buildGamesDashboard([]);

    expect(dashboard.cards).toEqual([]);
    expect(dashboard.featured).toBeUndefined();
    expect(dashboard.emptyLabel).toBe("NO GAMES");
  });
});
