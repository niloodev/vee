import { z } from "zod";

import { imageSchema } from "@/core/models/items/items.schemas";

export const programSchema = z.object({
  program: z.string().min(1).max(2000),
  args: z.string().max(2000),
});

export const installedGameSchema = programSchema.extend({
  name: z.string().min(1),
  source: z.enum(["steam", "shortcut"]),
});

export const programImagesSchema = z.object({
  icon: imageSchema.nullable(),
  cover: imageSchema.nullable(),
});
