import { z } from "zod";

import { progressEntrySchema } from "./progress.schemas";

export type IProgressEntry = z.infer<typeof progressEntrySchema>;

export interface IProgressModels {
  getProgress: () => Promise<IProgressEntry[]>;
  addProgress: (entry: IProgressEntry) => Promise<IProgressEntry>;
  sumMinutesSince: (since: string) => Promise<number>;
  clearProgress: () => Promise<void>;
}
