import type { z } from "zod";

import type {
  STREMIO_KINDS,
  stremioAccountSchema,
  stremioDetailsSchema,
  stremioMetaSchema,
  stremioTitleSchema,
} from "./stremio.schemas";

export type StremioKind = (typeof STREMIO_KINDS)[number];
export type StremioAccount = z.infer<typeof stremioAccountSchema>;
export type StremioTitle = z.infer<typeof stremioTitleSchema>;
export type StremioMeta = z.infer<typeof stremioMetaSchema>;
export type StremioVideo = StremioMeta["videos"][number];
export type StremioDetails = z.infer<typeof stremioDetailsSchema>;

/** `expired`: the access is not valid anymore. `missing`: nobody knows about it. */
export type StremioFailure = "expired" | "offline" | "missing";

export interface IStremioModels {
  startLink: () => Promise<void>;
  openLink: () => Promise<void>;
  /** Null while the person did not confirm. */
  checkLink: () => Promise<StremioAccount | null>;
  /** A confirmation after this saves nothing. */
  cancelLink: () => Promise<void>;
  readLibrary: () => Promise<StremioTitle[]>;
  readDetails: (kind: StremioKind, id: string) => Promise<StremioDetails>;
  /** Only for a title whose details were already read. */
  readImage: (
    kind: StremioKind,
    id: string,
    isBanner: boolean,
  ) => Promise<Blob>;
  openTitle: (kind: StremioKind, id: string) => Promise<void>;
  forgetAccess: () => Promise<boolean>;
}
