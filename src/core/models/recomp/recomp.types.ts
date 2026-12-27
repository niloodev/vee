import type { z } from "zod";

import type {
  RECOMP_SHAPES,
  recompDetailsSchema,
  recompGameSchema,
  recompLibrarySchema,
} from "./recomp.schemas";

export type RecompShape = (typeof RECOMP_SHAPES)[number];
export type RecompGame = z.infer<typeof recompGameSchema>;
export type RecompLibrary = z.infer<typeof recompLibrarySchema>;
export type RecompDetails = z.infer<typeof recompDetailsSchema>;

export interface IRecompModels {
  /** Null when this computer does not have RecompLauncher. */
  readLibrary: () => Promise<RecompLibrary | null>;
  /** Changes when RecompLauncher writes its library. */
  readStamp: () => Promise<string>;
  readDetails: (id: string) => Promise<RecompDetails>;
  readImage: (id: string, shape: RecompShape) => Promise<Blob>;
  openGame: (id: string) => Promise<void>;
}
