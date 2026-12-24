import { z } from "zod";

import { colorSchema, imageSchema } from "@/core/models/items";
import { LOCALES } from "@/shared/i18n";

export const accountSchema = z.object({
  username: z.string().min(1, "Username is required"),
  displayName: z.string().min(1, "Display name is required"),
  avatar: imageSchema,
  mediaColor: colorSchema,
  gamesColor: colorSchema,
  mcpEnabled: z.boolean().default(false),
  mcpKey: z.string().default(""),
  emulator: z.string().trim().max(2000).default(""),
  emulatorArgs: z.string().trim().max(2000).default(""),
  tmdbToken: z.string().trim().max(2000).default(""),
  steamGridDbKey: z.string().trim().max(200).default(""),
  language: z.enum(["", ...LOCALES]).default(""),
  checkUpdates: z.boolean().default(true),
});
