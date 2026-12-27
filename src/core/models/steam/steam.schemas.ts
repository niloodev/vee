import { z } from "zod";

export const STEAM_LANGUAGES = ["english", "brazilian"] as const;
export const STEAM_SHAPES = ["cover", "banner", "icon"] as const;

const count = z.number().int().min(0);
const gameId = z.string().regex(/^\d{1,10}$/);

export const steamAccountSchema = z.object({
  id: z.string().regex(/^\d{17}$/),
  name: z.string().transform((name) => name.trim().slice(0, 200)),
});

const playedSchema = z.object({
  id: gameId,
  /** Empty for a game that is not installed, when only this computer was asked. */
  name: z.string().transform((name) => name.trim().slice(0, 300)),
  minutes: count,
  /** Seconds since 1970, or zero when it was never played. */
  lastPlayed: count,
});

export const steamGameSchema = playedSchema;
export const steamLocalGameSchema = playedSchema.extend({
  /** Null when the disk is away or its file could not be read. */
  isInstalled: z.boolean().nullable(),
});

export const steamDetailsSchema = z.object({
  name: z.string(),
  summary: z.string(),
  developer: z.string(),
  publisher: z.string(),
  released: count,
  genres: z.array(z.string()),
});
