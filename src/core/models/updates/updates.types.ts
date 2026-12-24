import { z } from "zod";

import { availableUpdateSchema } from "./updates.schemas";

export type AvailableUpdate = z.infer<typeof availableUpdateSchema>;

export interface AppRelease {
  version: string;
  /** False in the development app, which never replaces itself. */
  canUpdate: boolean;
}

export interface DownloadProgress {
  received: number;
  /** Null when the server does not say the size. */
  total: number | null;
}

export interface IUpdateModels {
  getAppRelease: () => Promise<AppRelease>;
  findUpdate: () => Promise<{ version: string; notes?: string } | null>;
  downloadUpdate: (
    version: string,
    onProgress: (progress: DownloadProgress) => void,
  ) => Promise<void>;
  installUpdate: () => Promise<void>;
  openReleases: () => Promise<void>;
}
