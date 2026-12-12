import { fetch } from "@tauri-apps/plugin-http";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { searchCovers } from "./covers";
import type { CoverQuery } from "./covers.types";

vi.mock("@tauri-apps/plugin-http", () => ({ fetch: vi.fn() }));

const keys = { tmdbToken: "tmdb", steamGridDbKey: "grid" };
const query = (kind: CoverQuery["kind"], title = "Alien & Co"): CoverQuery => ({
  kind,
  title,
  keys,
});
const answer = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });
const calls = () => vi.mocked(fetch).mock.calls.map(([url]) => String(url));

beforeEach(() => {
  vi.mocked(fetch).mockReset();
});

describe("TMDB covers", () => {
  it("searches films with the token in the header and skips what has no poster", async () => {
    vi.mocked(fetch).mockResolvedValue(
      answer({
        results: [
          {
            id: 348,
            title: "Alien",
            release_date: "1979-05-25",
            poster_path: "/a1.jpg",
          },
          { id: 2, title: "No poster", poster_path: null },
          { id: 3, title: "Odd path", poster_path: "//evil.com/a.jpg" },
        ],
      }),
    );

    expect(await searchCovers(query("film"))).toEqual([
      {
        id: "348",
        title: "Alien",
        year: 1979,
        thumb: "https://image.tmdb.org/t/p/w185/a1.jpg",
        image: "https://image.tmdb.org/t/p/w500/a1.jpg",
      },
    ]);
    expect(calls()[0]).toBe(
      "https://api.themoviedb.org/3/search/movie?query=Alien+%26+Co&include_adult=false",
    );
    expect(vi.mocked(fetch).mock.calls[0][1]?.headers).toMatchObject({
      Authorization: "Bearer tmdb",
    });
  });

  it("reads the fields of series", async () => {
    vi.mocked(fetch).mockResolvedValue(
      answer({
        results: [
          {
            id: 1,
            name: "Severance",
            first_air_date: "2022-02-17",
            poster_path: "/s.jpg",
          },
        ],
      }),
    );

    expect(await searchCovers(query("series"))).toMatchObject([
      { title: "Severance", year: 2022 },
    ]);
    expect(calls()[0]).toContain("/search/tv?");
  });
});

describe("SteamGridDB covers", () => {
  it("finds the game, then its grids, only from the image host", async () => {
    const host = "https://cdn2.steamgriddb.com";
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        answer({
          data: [{ id: 7, name: "Celeste", release_date: 1516838400 }],
        }),
      )
      .mockResolvedValueOnce(
        answer({
          data: [{ id: 9, url: `${host}/g.png`, thumb: `${host}/t.jpg` }],
        }),
      );

    expect(await searchCovers(query("game", "a/b?c"))).toEqual([
      {
        id: "9",
        title: "Celeste",
        year: 2018,
        thumb: `${host}/t.jpg`,
        image: `${host}/g.png`,
      },
    ]);
    expect(calls()[0]).toBe(
      "https://www.steamgriddb.com/api/v2/search/autocomplete/a%2Fb%3Fc",
    );
    expect(calls()[1]).toContain("/grids/game/7?dimensions=600x900");
  });

  it("refuses images from another host", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(answer({ data: [{ id: 7, name: "Celeste" }] }))
      .mockResolvedValueOnce(
        answer({
          data: [
            { id: 9, url: "https://evil.com/g", thumb: "https://evil.com/t" },
          ],
        }),
      );

    await expect(searchCovers(query("game"))).rejects.toThrow();
  });
});

describe("failures", () => {
  it.each([
    [401, "invalidKey"],
    [429, "tooMany"],
    [500, "failed"],
  ])("turns the status %i into %s", async (status, reason) => {
    vi.mocked(fetch).mockResolvedValue(answer({}, status));

    await expect(searchCovers(query("film"))).rejects.toMatchObject({ reason });
  });

  it("makes no request without a key", async () => {
    const noKeys = { tmdbToken: "", steamGridDbKey: "" };

    await expect(
      searchCovers({ ...query("game"), keys: noKeys }),
    ).rejects.toMatchObject({ reason: "missingKey" });
    expect(fetch).not.toHaveBeenCalled();
  });
});
