import { describe, expect, it } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { IGameItem } from "@/core/models/items";

import { buildGamesDashboard, toGameCard } from "./gamesDashboard";

const base = itemsSeed.find((item) => item.domain === "games") as IGameItem;
const game = (id: number, overrides: Partial<IGameItem>): IGameItem => ({
  ...base,
  id,
  ...overrides,
});
const media = itemsSeed.filter((item) => item.domain === "media");

describe("buildGamesDashboard", () => {
  it("ignores the other domain", () => {
    const { stats } = buildGamesDashboard([...media, game(1, { rating: 4 })]);

    expect(stats.find((stat) => stat.label === "Avg rating")?.value).toBe(
      "4.0",
    );
  });

  it("features installed games only", () => {
    const { featured } = buildGamesDashboard([
      game(1, { status: "installed" }),
      game(2, { status: "archived" }),
    ]);

    expect(featured?.items.map((item) => item.id)).toEqual([1]);
  });

  it("features the last played games first", () => {
    const { featured } = buildGamesDashboard([
      game(1, { status: "installed", lastPlayed: "" }),
      game(2, { status: "installed", lastPlayed: "2026-01-01T00:00:00Z" }),
      game(3, { status: "installed", lastPlayed: "2026-02-01T00:00:00Z" }),
    ]);

    expect(featured?.items.map((item) => item.id)).toEqual([3, 2, 1]);
  });

  it("marks a game as ready only when installed with a launcher", () => {
    const cards = [
      game(1, { status: "installed", launcher: "steam://run/1" }),
      game(2, { status: "installed", launcher: "" }),
    ].map(toGameCard);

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

    expect(dashboard.featured).toBeUndefined();
    expect(dashboard.stats[0].value).toBe(0);
  });
});
