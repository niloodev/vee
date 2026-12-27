import { z } from "zod";

export const SERVICES = ["stremio", "steam", "recomp"] as const;
/** How the whole library of a service is reached. Empty when there is nothing beyond what this computer has. */
export const ACCESS_KINDS = ["", "login", "key"] as const;

const MAX_STATE = 50_000;

export const serviceSchema = z.enum(SERVICES);

export const integrationSchema = z.object({
  service: serviceSchema,
  accountId: z.string().max(100).default(""),
  accountName: z.string().trim().max(200).default(""),
  access: z.enum(ACCESS_KINDS).default(""),
  autoSync: z.boolean().default(true),
  /** Whether the person already chose what comes in. Until then nothing new enters by itself. */
  imported: z.boolean().default(false),
  lastSyncAt: z.iso.datetime().nullable().default(null),
  needsReconnect: z.boolean().default(false),
  staleNotified: z.boolean().default(false),
});

export const linkSchema = z.object({
  service: serviceSchema,
  externalId: z.string().min(1).max(300),
  /** The item of Vee, or null when the person left the title out. */
  itemUid: z.string().min(1).max(64).nullable(),
  /** The last state seen in the service, compared as text. Empty asks for another look. */
  seen: z.string().max(MAX_STATE).default(""),
  /** What Vee wrote from a fallback, to be replaced when the right source answers. Empty when complete. */
  written: z.string().max(MAX_STATE).default(""),
  /** The last total the service told, to tell it from one the person typed. Zero when it never told. */
  total: z.int().min(0).default(0),
});
