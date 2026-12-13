import { z } from "zod";

import { LOCALES } from "@/shared/i18n";

const accentColor = z
  .string()
  .regex(/^(#[0-9a-f]{6})?$/i)
  .default("");

export const accountSchema = z.object({
  username: z.string().min(1, "Username is required"),
  displayName: z.string().min(1, "Display name is required"),
  avatar: z.string().default(""),
  mediaColor: accentColor,
  gamesColor: accentColor,
  mcpEnabled: z.boolean().default(false),
  mcpKey: z.string().default(""),
  emulator: z.string().trim().max(2000).default(""),
  emulatorArgs: z.string().trim().max(2000).default(""),
  tmdbToken: z.string().trim().max(2000).default(""),
  steamGridDbKey: z.string().trim().max(200).default(""),
  language: z.enum(["", ...LOCALES]).default(""),
});
