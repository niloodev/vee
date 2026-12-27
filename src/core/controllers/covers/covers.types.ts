import { ControllerResult } from "@/core/controllers/controllers.types";
import { CoverCandidate, CoverQuery, KeyedSource } from "@/core/models/covers";

import { coverErrors } from "./covers.errors";

export type CoverErrorMessage = (typeof coverErrors)[keyof typeof coverErrors];

export interface CoversFound {
  candidates: CoverCandidate[];
  /** Set when part of the sources did not answer. */
  warning?: CoverErrorMessage;
}

export interface ICoverController {
  searchCovers: (
    query: CoverQuery,
  ) => Promise<ControllerResult<CoversFound, CoverErrorMessage>>;
  fetchImage: (
    url: string,
  ) => Promise<ControllerResult<Blob, CoverErrorMessage>>;
  openImageSearch: (
    query: string,
  ) => Promise<ControllerResult<null, CoverErrorMessage>>;
  checkKey: (
    source: KeyedSource,
    key: string,
  ) => Promise<ControllerResult<null, CoverErrorMessage>>;
  openKeyPage: (
    source: KeyedSource,
  ) => Promise<ControllerResult<null, CoverErrorMessage>>;
}
