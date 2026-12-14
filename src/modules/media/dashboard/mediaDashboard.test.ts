import { describe, expect, it } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { IMediaItem } from "@/core/models/items";
import type { Translate } from "@/shared/i18n";

import { buildMediaDashboard, toMediaCard } from "./mediaDashboard";

const english: Translate = (message) => message.en;
const base = itemsSeed.find((item) => item.domain === "media") as IMediaItem;
const title = (id: number, overrides: Partial<IMediaItem>): IMediaItem => ({
  ...base,
  id,
  ...overrides,
});
const games = itemsSeed.filter((item) => item.domain === "games");

describe("buildMediaDashboard", () => {
  it("ignores the other domain", () => {
    const { stats } = buildMediaDashboard(
      [...games, title(1, { rating: 4 })],
      english,
      0,
    );

    expect(stats.find((stat) => stat.label === "Avg rating")?.value).toBe(
      "4.0",
    );
  });

  it("shows the wide cover in the featured card, or the standing one without it", () => {
    const image = (banner: string) =>
      buildMediaDashboard(
        [title(1, { status: "watching", cover: "cover.png", banner })],
        english,
        0,
      ).featured?.items[0].image;

    expect(image("banner.png")).toBe("banner.png");
    expect(image("")).toBe("cover.png");
  });

  it("features titles being watched", () => {
    const { featured } = buildMediaDashboard(
      [title(1, { status: "watching" }), title(2, { status: "completed" })],
      english,
      0,
    );

    expect(featured?.items.map((item) => item.id)).toEqual([1]);
  });

  it("features the last 12 touched titles, newest first", () => {
    const items = Array.from({ length: 15 }, (_, index) =>
      title(index, {
        status: "watching",
        updatedAt: new Date(2026, 0, index + 1).toISOString(),
      }),
    );

    const { featured } = buildMediaDashboard(items, english, 0);

    expect(featured?.items).toHaveLength(12);
    expect(featured?.items[0].id).toBe(14);
  });

  it("computes progress, capped at 100%", () => {
    const cards = [
      title(1, { value: 7, total: 24 }),
      title(2, { value: 30, total: 24 }),
    ].map((item) => toMediaCard(item, english));

    expect(cards.map((card) => card.progress?.pct)).toEqual([29, 100]);
  });

  it("shows no progress for ongoing titles", () => {
    const card = toMediaCard(title(1, { value: 142, total: 0 }), english);

    expect(card.progress).toBeUndefined();
  });

  it("averages rated titles and skips unrated ones", () => {
    const { stats } = buildMediaDashboard(
      [
        title(1, { rating: 5 }),
        title(2, { rating: 4 }),
        title(3, { rating: 0 }),
      ],
      english,
      0,
    );

    expect(stats.find((stat) => stat.label === "Avg rating")?.value).toBe(
      "4.5",
    );
  });

  it("shows the hours of the month, or a dash while they are unknown", () => {
    const hours = (minutes: number | null) =>
      buildMediaDashboard([], english, minutes).stats.find(
        (stat) => stat.label === "Hours this month",
      )?.value;

    expect(hours(0)).toBe("0");
    expect(hours(95)).toBe("1.6");
    expect(hours(null)).toBe("-");
  });

  it("handles an empty library", () => {
    const dashboard = buildMediaDashboard([], english, 0);

    expect(dashboard.featured).toBeUndefined();
    expect(dashboard.stats[0].value).toBe(0);
  });
});
