import {
  CoverError,
  fetchImage as fetchImageModel,
  openImageSearch as openImageSearchModel,
  searchCovers as searchCoversModel,
} from "@/core/models/covers";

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
