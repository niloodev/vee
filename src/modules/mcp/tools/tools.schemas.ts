import { z } from "zod";

import {
  GAME_STATUSES,
  gameItemSchema,
  MEDIA_STATUSES,
  MEDIA_TYPES,
  mediaItemSchema,
} from "@/core/models/items";

const withoutDefault = (field: z.ZodType): z.ZodType =>
  field instanceof z.ZodDefault
    ? withoutDefault(field.unwrap() as z.ZodType)
    : field instanceof z.ZodOptional
      ? withoutDefault(field.unwrap() as z.ZodType)
      : field;

const editable = <K extends string>(
  shape: Record<string, z.ZodType>,
  keys: readonly K[],
) =>
  Object.fromEntries(
    keys.map((key) => [key, withoutDefault(shape[key]).optional()]),
  ) as Record<K, z.ZodOptional<z.ZodType>>;

const MEDIA_FIELDS = [
  "status",
  "value",
  "total",
  "epMinute",
  "epDuration",
  "rating",
  "year",
  "genres",
  "synopsis",
  "notes",
] as const;

const GAME_FIELDS = [
  "status",
  "platform",
  "developer",
  "publisher",
  "rating",
  "year",
  "genres",
  "description",
  "notes",
] as const;

const uid = z.string().min(1).max(64).describe("The uid of the item");
const mediaFields = editable(mediaItemSchema.shape, MEDIA_FIELDS);
const gameFields = editable(gameItemSchema.shape, GAME_FIELDS);
const { title } = mediaItemSchema.shape;

export const searchSchema = z.strictObject({
  domain: z.enum(["media", "games"]).optional(),
  query: z
    .string()
    .max(300)
    .optional()
    .describe("Text in the title, in a genre or in the platform of a game"),
  status: z.enum([...MEDIA_STATUSES, ...GAME_STATUSES]).optional(),
  type: z.enum(MEDIA_TYPES).optional().describe("Only titles have a type"),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});

export const getSchema = z.strictObject({ uid });

export const addMediaSchema = z.strictObject({
  title,
  type: mediaItemSchema.shape.type,
  ...mediaFields,
});

export const addGameSchema = z.strictObject({
  title,
  ...gameFields,
});

export const updateMediaSchema = z.strictObject({
  uid,
  title: title.optional(),
  type: mediaItemSchema.shape.type.optional(),
  ...mediaFields,
});

export const updateGameSchema = z.strictObject({
  uid,
  title: title.optional(),
  ...gameFields,
});

export const progressSchema = z
  .strictObject({
    uid,
    episodes: z
      .number()
      .int()
      .min(-1000)
      .max(1000)
      .optional()
      .describe("Finished episodes or videos to add. Negative goes back"),
    minutes: z
      .number()
      .int()
      .min(-10_000)
      .max(10_000)
      .optional()
      .describe("Minutes watched to add. Negative goes back"),
  })
  .refine(
    ({ episodes, minutes }) =>
      (episodes === undefined) !== (minutes === undefined),
    "Send either episodes or minutes",
  );
