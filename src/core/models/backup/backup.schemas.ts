import { z } from "zod";

export const BACKUP_PLACES = ["computer", "folder", "file"] as const;

export const backupFolderSchema = z.object({
  folder: z.string().min(1),
  isThere: z.boolean(),
  lastCopyAt: z.iso.datetime().nullable().catch(null),
});

export const backupFileSchema = z.object({
  /** The backups of this computer, the folder of the copies, or a file from the picker. */
  place: z.enum(BACKUP_PLACES),
  name: z.string().min(1),
  /** Who made it, for a copy in the folder. */
  computer: z.string().nullable(),
  /** Whether this computer made it. */
  isOwn: z.boolean(),
  takenAt: z.iso.datetime().nullable().catch(null),
  size: z.number().min(0),
});

export const backupContentsSchema = z.object({
  media: z.int().min(0),
  games: z.int().min(0),
});
