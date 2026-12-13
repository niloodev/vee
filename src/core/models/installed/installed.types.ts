import type { z } from "zod";

import type {
  installedGameSchema,
  programImagesSchema,
  programSchema,
} from "./installed.schemas";

export type IProgram = z.infer<typeof programSchema>;
export type IInstalledGame = z.infer<typeof installedGameSchema>;
export type IProgramImages = z.infer<typeof programImagesSchema>;

export interface IInstalledModels {
  listInstalledGames: () => Promise<IInstalledGame[]>;
  pickProgram: () => Promise<IProgram | null>;
  readProgramImages: (program: string) => Promise<IProgramImages>;
}
