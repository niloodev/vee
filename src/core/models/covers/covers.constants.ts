import type { CoverSourceInfo } from "./covers.types";

/** Where images come from, in the order they are shown. */
export const COVER_SOURCES = {
  steam: { name: "Steam", offers: { game: ["cover", "banner"] } },
  steamGridDb: {
    name: "SteamGridDB",
    offers: { game: ["cover", "banner", "icon"] },
    key: "steamGridDbKey",
  },
  tmdb: {
    name: "TMDB",
    offers: { film: ["cover", "banner"], series: ["cover", "banner"] },
    key: "tmdbToken",
  },
  cinemeta: {
    name: "Cinemeta",
    offers: { film: ["cover", "banner"], series: ["cover", "banner"] },
  },
  tvmaze: { name: "TVmaze", offers: { series: ["cover"] } },
} as const satisfies Record<string, CoverSourceInfo>;
