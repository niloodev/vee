import { requestWithKey, yearOf } from "../covers.request";
import { tmdbSearchSchema } from "../covers.schemas";
import type { SearchSource } from "../covers.types";

const API = "https://api.themoviedb.org/3/search";
const IMAGES = "https://image.tmdb.org/t/p";

const SIZES = {
  poster: { thumb: "w185", image: "w500" },
  backdrop: { thumb: "w300", image: "w780" },
};

export const checkTmdbKey = async (key: string) => {
  await requestWithKey(`${API}/movie?query=vee`, key, tmdbSearchSchema);
};

export const searchTmdb: SearchSource = async ({
  kind,
  shape,
  title,
  keys,
}) => {
  const isBanner = shape === "banner";
  const sizes = SIZES[isBanner ? "backdrop" : "poster"];
  const params = new URLSearchParams({ query: title, include_adult: "false" });
  const { results } = await requestWithKey(
    `${API}/${kind === "film" ? "movie" : "tv"}?${params}`,
    keys.tmdbToken,
    tmdbSearchSchema,
  );
  return results.flatMap((result) => {
    const path = isBanner ? result.backdrop_path : result.poster_path;
    return path
      ? [
          {
            id: `tmdb-${result.id}`,
            title: result.title ?? result.name ?? title,
            year: yearOf(result.release_date ?? result.first_air_date),
            thumb: `${IMAGES}/${sizes.thumb}${path}`,
            image: `${IMAGES}/${sizes.image}${path}`,
          },
        ]
      : [];
  });
};
