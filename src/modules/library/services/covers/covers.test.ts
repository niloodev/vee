import { describe, expect, it, vi } from "vitest";

import { sourcesFor } from "./covers";

vi.mock("@/core/controllers/covers", () => ({
  fetchImage: vi.fn(),
  openImageSearch: vi.fn(),
  searchCovers: vi.fn(),
}));

const keys = { tmdbToken: "tmdb", steamGridDbKey: "" };

describe("sourcesFor", () => {
  it("leaves TVmaze out of the wide covers, since it has none", () => {
    expect(sourcesFor("series", "banner", keys).ready).toEqual([
      "tmdb",
      "cinemeta",
    ]);
    expect(sourcesFor("series", "cover", keys).ready).toEqual([
      "tmdb",
      "cinemeta",
      "tvmaze",
    ]);
  });

  it("finds wide game covers in Steam and waits for the SteamGridDB key", () => {
    expect(sourcesFor("game", "banner", keys)).toEqual({
      ready: ["steam"],
      waiting: ["steamGridDb"],
    });
  });
});
