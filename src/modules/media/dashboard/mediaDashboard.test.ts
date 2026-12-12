import { describe, expect, it } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { IMediaItem } from "@/core/models/items";

import { buildMediaDashboard } from "./mediaDashboard";

const base = itemsSeed.find((item) => item.domain === "media") as IMediaItem;
const title = (id: number, overrides: Partial<IMediaItem>): IMediaItem => ({
  ...base,
  id,
  ...overrides,
});
const games = itemsSeed.filter((item) => item.domain === "games");

describe("buildMediaDashboard", () => {
  it("ignores games and hides archived titles from the grid", () => {
    const { cards, subtitle } = buildMediaDashboard([
      ...games,
      title(1, { status: "backlog" }),
      title(2, { status: "archived" }),
    ]);

    expect(cards.map((card) => card.id)).toEqual([1]);
    expect(subtitle).toBe("1 titles in your library");
  });

  it("features titles being watched", () => {
    const { featured } = buildMediaDashboard([
      title(1, { status: "watching" }),
      title(2, { status: "completed" }),
    ]);

    expect(featured?.items.map((item) => item.id)).toEqual([1]);
  });

  it("computes progress, capped at 100%", () => {
    const { cards } = buildMediaDashboard([
      title(1, { value: 7, total: 24 }),
      title(2, { value: 30, total: 24 }),
    ]);

    expect(cards.map((card) => card.progress?.pct)).toEqual([29, 100]);
  });

  it("shows no progress for ongoing titles", () => {
    const { cards } = buildMediaDashboard([title(1, { value: 142, total: 0 })]);

    expect(cards[0].progress).toBeUndefined();
  });

  it("averages rated titles and skips unrated ones", () => {
    const { stats } = buildMediaDashboard([
      title(1, { rating: 5 }),
      title(2, { rating: 4 }),
      title(3, { rating: 0 }),
    ]);

    expect(stats.find((stat) => stat.label === "Avg rating")?.value).toBe(
      "4.5",
    );
  });

  it("handles an empty library", () => {
    const dashboard = buildMediaDashboard([]);

    expect(dashboard.cards).toEqual([]);
    expect(dashboard.featured).toBeUndefined();
    expect(dashboard.emptyLabel).toBe("NO TITLES");
  });
});
