import { fetch } from "@tauri-apps/plugin-http";
import type { z } from "zod";

import type { CoverFailure } from "./covers.types";

const TIMEOUT = 15_000;

const REASONS: Record<number, CoverFailure> = {
  401: "invalidKey",
  403: "invalidKey",
  429: "tooMany",
};

export class CoverError extends Error {
  constructor(readonly reason: CoverFailure) {
    super(reason);
  }
}

export const request = async (
  url: string,
  headers?: Record<string, string>,
) => {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new CoverError(REASONS[response.status] ?? "failed");
  return response;
};

export const requestJson = async <T extends z.ZodType>(
  url: string,
  schema: T,
): Promise<z.infer<T>> => {
  const response = await request(url, { Accept: "application/json" });
  return schema.parse(await response.json());
};

export const requestWithKey = async <T extends z.ZodType>(
  url: string,
  key: string,
  schema: T,
): Promise<z.infer<T>> => {
  if (!key) throw new CoverError("missingKey");
  const response = await request(url, {
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
  });
  return schema.parse(await response.json());
};

export const yearOf = (date?: string | null) =>
  date ? Number(date.slice(0, 4)) || undefined : undefined;
