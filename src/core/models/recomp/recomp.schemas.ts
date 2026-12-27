import { z } from "zod";

import { MAX_YEAR } from "@/core/models/items";

export const RECOMP_SHAPES = ["cover", "banner", "icon"] as const;

const count = z.number().int().min(0);
const name = z.string().transform((text) => text.trim().slice(0, 300));

export const recompGameSchema = z.object({
  /** Goes to the command line of the launcher: it can never look like an option. */
  id: z.string().regex(/^[a-z\d][\w-]{0,99}$/i),
  /** Empty for a game that is not installed and that the catalog does not know. */
  name,
  /** The name of the port, which is not the one of the game. */
  project: name,
  minutes: count,
  /** Seconds since 1970, or zero when it was never played. */
  lastPlayed: count,
  isInstalled: z.boolean(),
});

export const recompLibrarySchema = z.object({
  /** Where the launcher is, to open the games with it. */
  program: z.string().min(1).max(2000),
  games: z.array(recompGameSchema),
});

export const recompDetailsSchema = z.object({
  name: z.string(),
  summary: z.string(),
  developer: z.string(),
  publisher: z.string(),
  /** Zero when the catalog does not tell. */
  year: count.max(MAX_YEAR),
  genres: z.array(z.string()),
});
