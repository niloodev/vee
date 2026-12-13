import { invoke } from "@tauri-apps/api/core";

import { CoverError, request } from "./covers.request";
import {
  CoverFailure,
  CoverSourceId,
  ICoverModels,
  SearchSource,
} from "./covers.types";
import {
  searchSteam,
  searchSteamGridDb,
  searchTmdb,
  searchTvmaze,
} from "./sources";

const MAX_CANDIDATES = 18;

const SEARCHES: Record<CoverSourceId, SearchSource> = {
  steam: searchSteam,
  steamGridDb: searchSteamGridDb,
  tmdb: searchTmdb,
  tvmaze: searchTvmaze,
};

const reasonOf = (error: unknown): CoverFailure =>
  error instanceof CoverError ? error.reason : "failed";

/** Asks every source at once. Fails only when none of them answers. */
const searchCovers: ICoverModels["searchCovers"] = async (query) => {
  const answers = await Promise.allSettled(
    query.sources.map((source) => SEARCHES[source](query)),
  );
  const failures = answers.flatMap((answer) =>
    answer.status === "rejected" ? [reasonOf(answer.reason)] : [],
  );
  if (failures.length === answers.length)
    throw new CoverError(failures[0] ?? "failed");

  return {
    candidates: answers
      .flatMap((answer) => (answer.status === "fulfilled" ? answer.value : []))
      .slice(0, MAX_CANDIDATES),
    failure: failures[0],
  };
};

const fetchImage: ICoverModels["fetchImage"] = async (url) =>
  (await request(url)).blob();

const openImageSearch: ICoverModels["openImageSearch"] = (query) =>
  invoke("open_image_search", { query });

export { CoverError, fetchImage, openImageSearch, searchCovers };
