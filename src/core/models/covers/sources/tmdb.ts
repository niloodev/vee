import { requestWithKey, yearOf } from "../covers.request";
import { tmdbSearchSchema } from "../covers.schemas";
import type { SearchSource } from "../covers.types";

const API = "https://api.themoviedb.org/3/search";
const IMAGES = "https://image.tmdb.org/t/p";

export const searchTmdb: SearchSource = async ({ kind, title, keys }) => {
  const params = new URLSearchParams({ query: title, include_adult: "false" });
  const { results } = await requestWithKey(
    `${API}/${kind === "film" ? "movie" : "tv"}?${params}`,
    keys.tmdbToken,
    tmdbSearchSchema,
  );
  return results.flatMap((result) =>
    result.poster_path
      ? [
          {
            id: `tmdb-${result.id}`,
            title: result.title ?? result.name ?? title,
            year: yearOf(result.release_date ?? result.first_air_date),
            thumb: `${IMAGES}/w185${result.poster_path}`,
            image: `${IMAGES}/w500${result.poster_path}`,
          },
        ]
      : [],
  );
};
