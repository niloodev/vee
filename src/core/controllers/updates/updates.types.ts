import { ControllerResult } from "@/core/controllers/controllers.types";
import {
  AppRelease,
  AvailableUpdate,
  DownloadProgress,
} from "@/core/models/updates";

import { updateErrors } from "./updates.errors";

export type UpdateError = (typeof updateErrors)[keyof typeof updateErrors];

export interface IUpdatesController {
  getAppRelease: () => Promise<ControllerResult<AppRelease, UpdateError>>;
  findUpdate: () => Promise<
    ControllerResult<AvailableUpdate | null, UpdateError>
  >;
  downloadUpdate: (
    version: string,
    onProgress: (progress: DownloadProgress) => void,
  ) => Promise<ControllerResult<null, UpdateError>>;
  installUpdate: () => Promise<ControllerResult<null, UpdateError>>;
  openReleases: () => Promise<ControllerResult<null, UpdateError>>;
}
