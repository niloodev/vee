import { fetch } from "@tauri-apps/plugin-http";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { checkKey, searchCovers } from "./covers";
import type { CoverQuery } from "./covers.types";

vi.mock("@tauri-apps/plugin-http", () => ({ fetch: vi.fn() }));

const keys = { tmdbToken: "tmdb", steamGridDbKey: "grid" };
const query = (
  kind: CoverQuery["kind"],
  sources: CoverQuery["sources"],
  title = "Alien & Co",
): CoverQuery => ({ kind, shape: "cover", title, keys, sources });
const candidates = async (wanted: CoverQuery) =>
  (await searchCovers(wanted)).candidates;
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

    expect(await candidates(query("film", ["tmdb"]))).toEqual([
      {
        id: "tmdb-348",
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

    expect(await candidates(query("series", ["tmdb"]))).toMatchObject([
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

    expect(await candidates(query("game", ["steamGridDb"], "a/b?c"))).toEqual([
      {
        id: "steamgriddb-9",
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

    await expect(
      searchCovers(query("game", ["steamGridDb"])),
    ).rejects.toThrow();
  });
});

describe("failures", () => {
  it.each([
    [401, "invalidKey"],
    [429, "tooMany"],
    [500, "failed"],
  ])("turns the status %i into %s", async (status, reason) => {
    vi.mocked(fetch).mockResolvedValue(answer({}, status));

    await expect(searchCovers(query("film", ["tmdb"]))).rejects.toMatchObject({
      reason,
    });
  });

  it("makes no request without a key", async () => {
    const noKeys = { tmdbToken: "", steamGridDbKey: "" };

    await expect(
      searchCovers({ ...query("game", ["steamGridDb"]), keys: noKeys }),
    ).rejects.toMatchObject({ reason: "missingKey" });
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("sources without a key", () => {
  it("finds games in the Steam store, with no key sent", async () => {
    vi.mocked(fetch).mockResolvedValue(
      answer({
        items: [
          { type: "app", id: 504230, name: "Celeste" },
          { type: "bundle", id: 1, name: "A bundle" },
        ],
      }),
    );

    const apps = "https://shared.steamstatic.com/store_item_assets/steam/apps";
    expect(await candidates(query("game", ["steam"]))).toEqual([
      {
        id: "steam-504230",
        title: "Celeste",
        thumb: `${apps}/504230/library_600x900.jpg`,
        image: `${apps}/504230/library_600x900_2x.jpg`,
      },
    ]);
    expect(calls()[0]).toBe(
      "https://store.steampowered.com/api/storesearch/?term=Alien+%26+Co&l=english&cc=us",
    );
    expect(vi.mocked(fetch).mock.calls[0][1]?.headers).not.toHaveProperty(
      "Authorization",
    );
  });

  it("finds series in TVmaze, and only with its own images", async () => {
    const show = (image: object | null) => ({
      show: { id: 1, name: "Severance", premiered: "2022-02-18", image },
    });
    const host = "https://static.tvmaze.com/uploads/images";
    vi.mocked(fetch).mockResolvedValueOnce(
      answer([
        show({ medium: `${host}/m.jpg`, original: `${host}/o.jpg` }),
        show(null),
      ]),
    );
    expect(await candidates(query("series", ["tvmaze"]))).toEqual([
      {
        id: "tvmaze-1",
        title: "Severance",
        year: 2022,
        thumb: `${host}/m.jpg`,
        image: `${host}/o.jpg`,
      },
    ]);

    vi.mocked(fetch).mockResolvedValueOnce(
      answer([
        show({ medium: "https://evil.com/m", original: "https://evil.com/o" }),
      ]),
    );
    expect(await candidates(query("series", ["tvmaze"]))).toEqual([]);
  });
});

describe("Cinemeta covers", () => {
  it("finds films and series without a key, with images made from the id", async () => {
    const images = "https://images.metahub.space";
    vi.mocked(fetch).mockImplementation(async () =>
      answer({
        metas: [
          { id: "tt0078748", name: "Alien", releaseInfo: "1979" },
          { id: "tt0090605", name: "Aliens" },
        ],
      }),
    );

    expect(await candidates(query("film", ["cinemeta"]))).toEqual([
      {
        id: "cinemeta-tt0078748",
        title: "Alien",
        year: 1979,
        thumb: `${images}/poster/small/tt0078748/img`,
        image: `${images}/poster/medium/tt0078748/img`,
      },
      expect.objectContaining({ title: "Aliens", year: undefined }),
    ]);
    expect(calls()[0]).toBe(
      "https://v3-cinemeta.strem.io/catalog/movie/top/search=Alien%20%26%20Co.json",
    );

    const [wide] = await candidates({
      ...query("series", ["cinemeta"]),
      shape: "banner",
    });
    expect(calls()[1]).toContain("/catalog/series/");
    expect(wide.image).toBe(`${images}/background/medium/tt0078748/img`);
  });

  it("refuses an id that could change the address of the image", async () => {
    vi.mocked(fetch).mockResolvedValue(
      answer({ metas: [{ id: "../../evil", name: "Alien" }] }),
    );

    await expect(
      searchCovers(query("film", ["cinemeta"])),
    ).rejects.toMatchObject({ message: "failed" });
  });
});

describe("several sources", () => {
  const steam = { items: [{ type: "app", id: 1, name: "Celeste" }] };
  const both = query("game", ["steam", "steamGridDb"]);
  const answerBySite = (grid: Response) =>
    vi
      .mocked(fetch)
      .mockImplementation(async (url) =>
        String(url).includes("steampowered") ? answer(steam) : grid,
      );

  it("shows what came when one of them fails, and says why", async () => {
    answerBySite(answer({}, 401));

    expect(await searchCovers(both)).toMatchObject({
      candidates: [{ id: "steam-1" }],
      failure: "invalidKey",
    });
  });

  it("reports no failure when all of them answer", async () => {
    answerBySite(answer({ data: [] }));

    expect((await searchCovers(both)).failure).toBeUndefined();
  });

  it("leaves room for every source when one has many results", async () => {
    const host = "https://static.tvmaze.com/uploads/images";
    const image = { medium: `${host}/m.jpg`, original: `${host}/o.jpg` };
    const many = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: "One",
      poster_path: "/p.jpg",
    }));
    vi.mocked(fetch).mockImplementation(async (url) =>
      String(url).includes("tvmaze")
        ? answer([{ show: { id: 1, name: "One", image } }])
        : answer({ results: many }),
    );

    const ids = (await candidates(query("series", ["tmdb", "tvmaze"]))).map(
      ({ id }) => id,
    );
    expect(ids).toHaveLength(18);
    expect(ids).toContain("tvmaze-1");
  });

  it("asks SteamGridDB for icons", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(answer({ data: [{ id: 7, name: "Celeste" }] }))
      .mockResolvedValueOnce(answer({ data: [] }));

    await searchCovers({ ...query("game", ["steamGridDb"]), shape: "icon" });

    expect(calls()[1]).toContain("/icons/game/7?");
  });

  it("asks SteamGridDB for heroes, without logos, when the cover lies down", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(answer({ data: [{ id: 7, name: "Celeste" }] }))
      .mockResolvedValueOnce(answer({ data: [] }));

    await searchCovers({ ...query("game", ["steamGridDb"]), shape: "banner" });

    expect(calls()[1]).toContain("/heroes/game/7?");
  });

  it("takes the Steam library hero, without the logo, as the wide cover", async () => {
    vi.mocked(fetch).mockResolvedValue(
      answer({ items: [{ type: "app", id: 504230, name: "Celeste" }] }),
    );

    const apps = "https://shared.steamstatic.com/store_item_assets/steam/apps";
    expect(
      await candidates({ ...query("game", ["steam"]), shape: "banner" }),
    ).toMatchObject([
      {
        thumb: `${apps}/504230/library_hero.jpg`,
        image: `${apps}/504230/library_hero.jpg`,
      },
    ]);
  });

  it("takes the TMDB backdrop as the wide cover and skips what has none", async () => {
    vi.mocked(fetch).mockResolvedValue(
      answer({
        results: [
          {
            id: 1,
            title: "Alien",
            poster_path: "/p.jpg",
            backdrop_path: "/b.jpg",
          },
          { id: 2, title: "No backdrop", poster_path: "/p.jpg" },
          { id: 3, title: "Odd path", backdrop_path: "//evil.com/b.jpg" },
        ],
      }),
    );

    expect(
      await candidates({ ...query("film", ["tmdb"]), shape: "banner" }),
    ).toMatchObject([
      {
        id: "tmdb-1",
        thumb: "https://image.tmdb.org/t/p/w300/b.jpg",
        image: "https://image.tmdb.org/t/p/w780/b.jpg",
      },
    ]);
  });
});

describe("testing a key", () => {
  it("asks the source with the key of the person", async () => {
    vi.mocked(fetch).mockImplementation(async () =>
      answer({ results: [], data: [] }),
    );

    await checkKey("tmdb", "mine");
    await checkKey("steamGridDb", "mine");

    expect(calls()).toEqual([
      "https://api.themoviedb.org/3/search/movie?query=vee",
      "https://www.steamgriddb.com/api/v2/search/autocomplete/vee",
    ]);
    for (const [, options] of vi.mocked(fetch).mock.calls)
      expect(options?.headers).toMatchObject({ Authorization: "Bearer mine" });
  });

  it("fails with the reason", async () => {
    vi.mocked(fetch).mockResolvedValue(answer({}, 401));

    await expect(checkKey("tmdb", "wrong")).rejects.toMatchObject({
      reason: "invalidKey",
    });
  });
});
