// @vitest-environment node
import { deflateSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import type { StremioVideo } from "@/core/models/stremio";

import { positionOf } from "./position";
import { inOrderOf, readWatched } from "./watched";

const videosOf = (count: number, first = 1): StremioVideo[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `tt1:1:${first + index}`,
    season: 1,
    episode: first + index,
    released: "",
  }));

const pack = (anchor: string, place: number, ...bytes: number[]) =>
  `${anchor}:${place}:${deflateSync(Buffer.from(bytes)).toString("base64")}`;

describe("readWatched", () => {
  it("reads the example of Stremio", async () => {
    const videos = videosOf(8).map((video) => ({
      ...video,
      id: video.id.replace("tt1", "tt2934286"),
    }));

    const watched = await readWatched(
      "tt2934286:1:5:5:eJyTZwAAAEAAIA==",
      videos,
    );

    expect([...watched]).toEqual(videos.slice(0, 5).map(({ id }) => id));
  });

  it("follows the last one when the list grew or shrank at the start", async () => {
    const text = pack("tt1:1:3", 3, 0b101);

    expect([...(await readWatched(text, videosOf(4, 0)))]).toEqual([
      "tt1:1:1",
      "tt1:1:3",
    ]);
    expect([...(await readWatched(text, videosOf(3, 2)))]).toEqual(["tt1:1:3"]);
  });

  it("finds nothing in a text it does not understand", async () => {
    const videos = videosOf(3);
    for (const text of [
      "",
      "undefined:1:eJyTZwAAAEAAIA==",
      "tt1:1:3:x:eJyTZwAAAEAAIA==",
      "tt1:1:3:3:not base64",
      "tt1:1:3:3:AAAA",
    ])
      expect((await readWatched(text, videos)).size, text).toBe(0);
  });

  it("refuses a text that unfolds beyond any title", async () => {
    const huge = deflateSync(Buffer.alloc(10_000_000, 255)).toString("base64");

    expect((await readWatched(`tt1:1:3:3:${huge}`, videosOf(3))).size).toBe(0);
  });
});

describe("inOrderOf", () => {
  it("counts by season, episode and date, with the specials first", () => {
    const video = (
      id: string,
      season: number,
      episode: number,
      released = "",
    ) => ({
      id,
      season,
      episode,
      released,
    });

    expect(
      inOrderOf([
        video("d", 2, 1),
        video("c", 1, 2, "2020"),
        video("b", 1, 2, "2019"),
        video("a", 0, 5),
      ]).map(({ id }) => id),
    ).toEqual(["a", "b", "c", "d"]);
  });
});

describe("positionOf", () => {
  const meta = {
    name: "Dark",
    description: "",
    genres: [],
    runtime: "",
    releaseInfo: "",
    videos: [2, 3, 4].flatMap((count, season) =>
      videosOf(count).map((video) => ({
        ...video,
        id: video.id.replace("tt1:1", `tt1:${season}`),
        season,
      })),
    ),
  };
  const at = (video: string, watched: string, minutes = 0) =>
    positionOf(
      "Series",
      { video, watched, minutes, isWatched: false } as never,
      meta,
      7,
    );

  it("counts the episodes marked as watched, but not the specials", async () => {
    const some = pack("tt1:1:3", 5, 0b11111);
    expect(await at("tt1:1:3", some, 9)).toMatchObject({
      value: 3,
      epMinute: 0,
      isDone: false,
    });
    expect(await at("tt1:2:2", some, 9)).toMatchObject({
      value: 4,
      epMinute: 9,
    });
    expect(await at("tt1:2:4", pack("tt1:2:4", 9, 0xff, 1))).toMatchObject({
      value: 7,
      isDone: true,
    });
  });

  it("only knows how far the person got when a special is open", async () => {
    expect(await at("tt1:0:1", pack("tt1:1:3", 5, 0b11100), 9)).toMatchObject({
      value: 3,
      epMinute: 0,
      isAtLeast: true,
    });
  });
});
