import { z } from "zod";

import { IMAGE_TYPES } from "@/shared/utils";

const IMAGE_DATA_URL = new RegExp(
  `^(data:(${IMAGE_TYPES.join("|")});base64,[A-Za-z0-9+/]+={0,2})?$`,
);

export const MEDIA_STATUSES = [
  "watching",
  "backlog",
  "completed",
  "dropped",
  "archived",
] as const;
export const GAME_STATUSES = ["installed", "uninstalled", "archived"] as const;
export const MEDIA_TYPES = [
  "Series",
  "Film",
  "Podcast",
  "Video series",
] as const;
export const MEDIA_UNITS = ["eps", "videos", "min"] as const;

export const MAX_IMAGE_LENGTH = 3_000_000;
export const MAX_GENRES = 30;
export const MAX_COUNT = 1_000_000;
export const MAX_YEAR = 9999;
export const MAX_GENRE_LENGTH = 60;
export const MAX_LABEL = 300;
export const MAX_TEXT = 10_000;
export const MAX_LAUNCH = 2000;
export const MAX_RATING = 5;
/** A rating goes by half stars. */
export const RATING_STEP = 0.5;

const count = z.number().int().min(0).max(MAX_COUNT).default(0);
const label = z.string().trim().max(MAX_LABEL).default("");
const longText = z.string().max(MAX_TEXT).default("");

export const imageSchema = z
  .string()
  .max(MAX_IMAGE_LENGTH)
  .regex(IMAGE_DATA_URL)
  .default("");

export const colorSchema = z
  .string()
  .regex(/^(#[0-9a-f]{6})?$/i)
  .default("");

const baseFields = {
  id: z.number().int().positive().optional(),
  uid: z.string().min(1).max(64).optional(),
  title: z.string().trim().min(1).max(MAX_LABEL),
  rating: z.number().min(0).max(MAX_RATING).multipleOf(RATING_STEP).default(0),
  year: z.number().int().min(0).max(MAX_YEAR).optional(),
  genres: z
    .array(z.string().trim().min(1).max(MAX_GENRE_LENGTH))
    .max(MAX_GENRES)
    .default([]),
  notes: longText,
  cover: imageSchema,
  banner: imageSchema,
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
};

export const mediaItemSchema = z.object({
  ...baseFields,
  domain: z.literal("media"),
  type: z.enum(MEDIA_TYPES),
  status: z.enum(MEDIA_STATUSES),
  value: count,
  total: count,
  unit: z.enum(MEDIA_UNITS).default("eps"),
  epMinute: count,
  epDuration: count,
  subtitle: label,
  synopsis: longText,
  prevStatus: z.enum(MEDIA_STATUSES).optional(),
});

export const gameItemSchema = z.object({
  ...baseFields,
  domain: z.literal("games"),
  status: z.enum(GAME_STATUSES),
  platform: label,
  developer: label,
  publisher: label,
  playtime: count,
  lastPlayed: label,
  installSize: count,
  installDir: z.string().trim().max(2000).default(""),
  launcher: z.string().trim().max(MAX_LAUNCH).default(""),
  launcherArgs: z.string().trim().max(MAX_LAUNCH).default(""),
  launcherTrusted: z.boolean().default(false),
  icon: imageSchema,
  color: colorSchema,
  description: longText,
  prevStatus: z.enum(GAME_STATUSES).optional(),
});

export const itemSchema = z.discriminatedUnion("domain", [
  mediaItemSchema,
  gameItemSchema,
]);
