import { z } from "zod";

const text = z.string().catch("");
const amount = z.number().min(0).catch(0);
const flag = z.union([z.boolean(), z.number().transform(Boolean)]).catch(false);

export const stremioAccountSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().transform((name) => name.slice(0, 200)),
});

export const STREMIO_KINDS = ["movie", "series"] as const;

/** A title of the library of Stremio. The times are in milliseconds. */
export const stremioTitleSchema = z.object({
  _id: z.string().min(1).max(200),
  type: z.enum(STREMIO_KINDS),
  name: z.string().trim().min(1).max(1000),
  removed: flag,
  temp: flag,
  state: z.object({
    lastWatched: text,
    timeOffset: amount,
    duration: amount,
    timesWatched: amount,
    flaggedWatched: flag,
    video_id: text,
    watched: text,
  }),
});

/** What an addon says about a title, already without anything that could tell its address. */
export const stremioMetaSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  genres: z.array(z.string()),
  runtime: z.string(),
  releaseInfo: z.string(),
  videos: z.array(
    z.object({
      id: z.string().min(1),
      season: z.number().int().min(0),
      episode: z.number().int().min(0),
      released: z.string(),
    }),
  ),
});

export const stremioDetailsSchema = z.object({
  meta: stremioMetaSchema,
  isComplete: z.boolean(),
});
