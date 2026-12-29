import type { BackupFolder } from "@/core/models/backup";

/** One copy for each day, counted on the clock of the person. */
export const isCopyDue = (
  { lastCopyAt }: Pick<BackupFolder, "lastCopyAt">,
  now = new Date(),
) =>
  lastCopyAt === null ||
  new Date(lastCopyAt).toDateString() !== now.toDateString();
