import { requestJson, yearOf } from "../covers.request";
import { tvmazeSearchSchema } from "../covers.schemas";
import type { SearchSource } from "../covers.types";

const SEARCH = "https://api.tvmaze.com/search/shows";
const MAX_RESULTS = 6;

export const searchTvmaze: SearchSource = async ({ title }) => {
  const params = new URLSearchParams({ q: title });
  const results = await requestJson(`${SEARCH}?${params}`, tvmazeSearchSchema);
  return results
    .flatMap(({ show }) =>
      show.image
        ? [
            {
              id: `tvmaze-${show.id}`,
              title: show.name,
              year: yearOf(show.premiered),
              thumb: show.image.medium,
              image: show.image.original,
            },
          ]
        : [],
    )
    .slice(0, MAX_RESULTS);
};
