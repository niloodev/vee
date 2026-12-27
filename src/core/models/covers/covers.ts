import { invoke } from "@tauri-apps/api/core";

import { CoverError, request } from "./covers.request";
import {
  CoverCandidate,
  CoverFailure,
  CoverSourceId,
  ICoverModels,
  KeyedSource,
  SearchSource,
} from "./covers.types";
import {
  checkSteamGridDbKey,
  checkTmdbKey,
  searchCinemeta,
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
  cinemeta: searchCinemeta,
  tvmaze: searchTvmaze,
};

const CHECKS: Record<KeyedSource, (key: string) => Promise<void>> = {
  tmdb: checkTmdbKey,
  steamGridDb: checkSteamGridDbKey,
};

const reasonOf = (error: unknown): CoverFailure => {
  if (error instanceof CoverError) return error.reason;
  console.error("Image source failed:", error);
  return "failed";
};

/** Takes one result of each source at a time, so the limit does not leave any of them out. */
const interleave = (lists: CoverCandidate[][]) =>
  Array.from({ length: Math.max(0, ...lists.map((list) => list.length)) })
    .flatMap((_, index) => lists.map((list) => list[index]))
    .filter((candidate) => candidate !== undefined);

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
    candidates: interleave(
      answers.map((answer) =>
        answer.status === "fulfilled" ? answer.value : [],
      ),
    ).slice(0, MAX_CANDIDATES),
    failure: failures[0],
  };
};

const fetchImage: ICoverModels["fetchImage"] = async (url) =>
  (await request(url)).blob();

const openImageSearch: ICoverModels["openImageSearch"] = (query) =>
  invoke("open_image_search", { query });

const checkKey: ICoverModels["checkKey"] = (source, key) => CHECKS[source](key);

const openKeyPage: ICoverModels["openKeyPage"] = (source) =>
  invoke("open_key_page", { page: source });

export {
  checkKey,
  CoverError,
  fetchImage,
  openImageSearch,
  openKeyPage,
  searchCovers,
};
