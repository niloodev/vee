import {
  addProgress as addProgressModel,
  clearProgress as clearProgressModel,
  getProgress as getProgressModel,
  progressEntrySchema,
  sumMinutesSince,
} from "@/core/models/progress";

import { progressErrors } from "./progress.errors";
import { IProgressController } from "./progress.types";

export const getProgress: IProgressController["getProgress"] = async () => {
  try {
    const entries = await getProgressModel();
    return { message: "Progress loaded", payload: entries };
  } catch (error) {
    console.error("getProgress failed:", error);
    return { error: progressErrors.progressNotLoaded };
  }
};

export const addProgress: IProgressController["addProgress"] = async (
  entry,
) => {
  const parsed = progressEntrySchema.safeParse(entry);
  if (!parsed.success) return { error: progressErrors.progressNotValid };
  try {
    const saved = await addProgressModel(parsed.data);
    return { message: "Progress logged", payload: saved };
  } catch (error) {
    console.error("addProgress failed:", error);
    return { error: progressErrors.progressNotSaved };
  }
};

/** Minutes logged since the first day of the current month, in the local time zone. */
export const getMonthMinutes: IProgressController["getMonthMinutes"] = async (
  now = new Date(),
) => {
  try {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const minutes = await sumMinutesSince(start.toISOString());
    return { message: "Progress loaded", payload: Math.max(0, minutes) };
  } catch (error) {
    console.error("getMonthMinutes failed:", error);
    return { error: progressErrors.progressNotLoaded };
  }
};

export const clearProgress: IProgressController["clearProgress"] = async () => {
  try {
    await clearProgressModel();
    return { message: "Progress cleared", payload: null };
  } catch (error) {
    console.error("clearProgress failed:", error);
    return { error: progressErrors.progressNotCleared };
  }
};
