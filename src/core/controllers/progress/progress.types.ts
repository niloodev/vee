import { ControllerResult } from "@/core/controllers/controllers.types";
import { IProgressEntry } from "@/core/models/progress";

import { progressErrors } from "./progress.errors";

type ProgressErrorKey = keyof typeof progressErrors;
export type ProgressError = (typeof progressErrors)[ProgressErrorKey];

export interface IProgressController {
  getProgress: () => Promise<ControllerResult<IProgressEntry[], ProgressError>>;
  addProgress: (
    entry: IProgressEntry,
  ) => Promise<ControllerResult<IProgressEntry, ProgressError>>;
  getMonthMinutes: (
    now?: Date,
  ) => Promise<ControllerResult<number, ProgressError>>;
  clearProgress: () => Promise<ControllerResult<null, ProgressError>>;
}
