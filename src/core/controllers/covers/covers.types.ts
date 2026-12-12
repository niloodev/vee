import { ControllerResult } from "@/core/controllers/controllers.types";
import { CoverCandidate, CoverQuery } from "@/core/models/covers";

import { coverErrors } from "./covers.errors";

export type CoverErrorMessage = (typeof coverErrors)[keyof typeof coverErrors];

export interface ICoverController {
  searchCovers: (
    query: CoverQuery,
  ) => Promise<ControllerResult<CoverCandidate[], CoverErrorMessage>>;
  fetchImage: (
    url: string,
  ) => Promise<ControllerResult<Blob, CoverErrorMessage>>;
}
