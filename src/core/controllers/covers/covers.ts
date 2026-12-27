import {
  checkKey as checkKeyModel,
  CoverError,
  fetchImage as fetchImageModel,
  openImageSearch as openImageSearchModel,
  openKeyPage as openKeyPageModel,
  searchCovers as searchCoversModel,
} from "@/core/models/covers";
import type { KeyedSource } from "@/core/models/covers";

import { coverErrors } from "./covers.errors";
import { ICoverController } from "./covers.types";

export const searchCovers: ICoverController["searchCovers"] = async (query) => {
  try {
    const { candidates, failure } = await searchCoversModel(query);
    return {
      message: "Covers found",
      payload: { candidates, warning: failure && coverErrors[failure] },
    };
  } catch (error) {
    if (error instanceof CoverError)
      return { error: coverErrors[error.reason] };
    console.error("searchCovers failed:", error);
    return { error: coverErrors.failed };
  }
};

export const fetchImage: ICoverController["fetchImage"] = async (url) => {
  try {
    return { message: "Image loaded", payload: await fetchImageModel(url) };
  } catch (error) {
    console.error("fetchImage failed:", error);
    return { error: coverErrors.imageNotLoaded };
  }
};

const SHORT_TMDB_KEY = /^[0-9a-f]{32}$/i;
/** What a key looks like: a password pasted by mistake never leaves Vee. */
const KEY_SHAPES: Record<KeyedSource, RegExp> = {
  tmdb: /^[\w-]+\.[\w-]+\.[\w-]+$/,
  steamGridDb: /^[\w-]{16,64}$/,
};

export const checkKey: ICoverController["checkKey"] = async (source, key) => {
  if (source === "tmdb" && SHORT_TMDB_KEY.test(key))
    return { error: coverErrors.shortTmdbKey };
  if (!KEY_SHAPES[source].test(key)) return { error: coverErrors.notAKey };
  try {
    await checkKeyModel(source, key);
    return { message: "Key works", payload: null };
  } catch (error) {
    if (error instanceof CoverError && error.reason === "invalidKey")
      return { error: coverErrors.keyRefused };
    if (error instanceof CoverError && error.reason === "tooMany")
      return { error: coverErrors.tooMany };
    console.error("checkKey failed:", error);
    return { error: coverErrors.keyNotChecked };
  }
};

export const openKeyPage: ICoverController["openKeyPage"] = async (source) => {
  try {
    await openKeyPageModel(source);
    return { message: "Browser opened", payload: null };
  } catch (error) {
    console.error("openKeyPage failed:", error);
    return { error: coverErrors.browserNotOpened };
  }
};

export const openImageSearch: ICoverController["openImageSearch"] = async (
  query,
) => {
  try {
    await openImageSearchModel(query);
    return { message: "Browser opened", payload: null };
  } catch (error) {
    console.error("openImageSearch failed:", error);
    return { error: coverErrors.browserNotOpened };
  }
};
