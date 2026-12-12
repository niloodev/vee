import { fetch } from "@tauri-apps/plugin-http";
import type { z } from "zod";

import {
  gameSearchSchema,
  gridSearchSchema,
  tmdbSearchSchema,
} from "./covers.schemas";
import {
  CoverCandidate,
  CoverFailure,
  CoverQuery,
  ICoverModels,
} from "./covers.types";

const TMDB_API = "https://api.themoviedb.org/3/search";
const TMDB_IMAGES = "https://image.tmdb.org/t/p";
const GRID_API = "https://www.steamgriddb.com/api/v2";
const GRID_FILTER =
  "dimensions=600x900&types=static&nsfw=false&humor=false&mimes=image/png,image/jpeg,image/webp";
const TIMEOUT = 15_000;
const MAX_GAMES = 3;
const MAX_CANDIDATES = 18;

export class CoverError extends Error {
  constructor(readonly reason: CoverFailure) {
    super(reason);
  }
}

const REASONS: Record<number, CoverFailure> = {
  401: "invalidKey",
  403: "invalidKey",
  429: "tooMany",
};

const request = async (url: string, headers?: Record<string, string>) => {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new CoverError(REASONS[response.status] ?? "failed");
  return response;
};

const requestJson = async <T extends z.ZodType>(
  url: string,
  key: string,
  schema: T,
): Promise<z.infer<T>> => {
  if (!key) throw new CoverError("missingKey");
  const response = await request(url, {
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
  });
  return schema.parse(await response.json());
};

const yearOf = (date?: string | null) =>
  date ? Number(date.slice(0, 4)) || undefined : undefined;

const searchTmdb = async (
  { kind, title }: CoverQuery,
  token: string,
): Promise<CoverCandidate[]> => {
  const params = new URLSearchParams({ query: title, include_adult: "false" });
  const { results } = await requestJson(
    `${TMDB_API}/${kind === "film" ? "movie" : "tv"}?${params}`,
    token,
    tmdbSearchSchema,
  );
  return results.flatMap((result) =>
    result.poster_path
      ? [
          {
            id: String(result.id),
            title: result.title ?? result.name ?? title,
            year: yearOf(result.release_date ?? result.first_air_date),
            thumb: `${TMDB_IMAGES}/w185${result.poster_path}`,
            image: `${TMDB_IMAGES}/w500${result.poster_path}`,
          },
        ]
      : [],
  );
};

const searchGrids = async (
  { title }: CoverQuery,
  key: string,
): Promise<CoverCandidate[]> => {
  const games = await requestJson(
    `${GRID_API}/search/autocomplete/${encodeURIComponent(title)}`,
    key,
    gameSearchSchema,
  );
  const found = await Promise.all(
    games.data.slice(0, MAX_GAMES).map(async (game) => {
      const grids = await requestJson(
        `${GRID_API}/grids/game/${game.id}?${GRID_FILTER}`,
        key,
        gridSearchSchema,
      );
      return grids.data.map((grid) => ({
        id: String(grid.id),
        title: game.name,
        year: game.release_date
          ? new Date(game.release_date * 1000).getUTCFullYear()
          : undefined,
        thumb: grid.thumb,
        image: grid.url,
      }));
    }),
  );
  return found.flat();
};

const searchCovers: ICoverModels["searchCovers"] = async (query) => {
  const candidates =
    query.kind === "game"
      ? await searchGrids(query, query.keys.steamGridDbKey)
      : await searchTmdb(query, query.keys.tmdbToken);
  return candidates.slice(0, MAX_CANDIDATES);
};

const fetchImage: ICoverModels["fetchImage"] = async (url) =>
  (await request(url)).blob();

export { fetchImage, searchCovers };
