import {
  CoverError,
  fetchImage as fetchImageModel,
  searchCovers as searchCoversModel,
} from "@/core/models/covers";

import { coverErrors } from "./covers.errors";
import { ICoverController } from "./covers.types";

export const searchCovers: ICoverController["searchCovers"] = async (query) => {
  try {
    return { message: "Covers found", payload: await searchCoversModel(query) };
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
