import type { CoverSourceInfo } from "./covers.types";

/** Where images come from, in the order they are shown. */
export const COVER_SOURCES = {
  steam: { name: "Steam", offers: { game: ["cover"] } },
  steamGridDb: {
    name: "SteamGridDB",
    offers: { game: ["cover", "icon"] },
    key: "steamGridDbKey",
  },
  tmdb: {
    name: "TMDB",
    offers: { film: ["cover"], series: ["cover"] },
    key: "tmdbToken",
  },
  tvmaze: { name: "TVmaze", offers: { series: ["cover"] } },
} as const satisfies Record<string, CoverSourceInfo>;
