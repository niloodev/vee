import { z } from "zod";

import { MAX_NOTES, MAX_VERSION } from "./updates.constants";

const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;

/** What the release says about itself. Only the installer is signed, not these words. */
export const availableUpdateSchema = z.object({
  version: z.string().max(MAX_VERSION).regex(SEMVER),
  notes: z
    .string()
    .transform((notes) => notes.slice(0, MAX_NOTES))
    .catch(""),
});
