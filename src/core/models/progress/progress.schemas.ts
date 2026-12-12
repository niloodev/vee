import { z } from "zod";

const MAX_MINUTES = 1_000_000;

export const progressEntrySchema = z.object({
  uid: z.string().min(1).max(64).optional(),
  itemUid: z.string().min(1).max(64),
  minutes: z.number().int().min(-MAX_MINUTES).max(MAX_MINUTES),
  loggedAt: z.iso.datetime().optional(),
});
