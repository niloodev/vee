import { invoke } from "@tauri-apps/api/core";

import type { RemoteFailure } from "./remote.types";

export class RemoteError extends Error {
  constructor(readonly reason: RemoteFailure) {
    super(reason);
  }
}

const isFailure = (value: unknown): value is RemoteFailure =>
  value === "expired" || value === "offline" || value === "missing";

/** Asks a native command that talks to a service. It answers a failure with its reason and nothing else. */
export const ask = async <T>(
  command: string,
  args?: Record<string, unknown>,
) => {
  try {
    return await invoke<T>(command, args);
  } catch (error) {
    throw isFailure(error) ? new RemoteError(error) : error;
  }
};
