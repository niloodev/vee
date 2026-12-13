import { ControllerResult } from "@/core/controllers/controllers.types";
import {
  IInstalledGame,
  IProgram,
  IProgramImages,
} from "@/core/models/installed";

import { installedErrors } from "./installed.errors";

export type InstalledError =
  (typeof installedErrors)[keyof typeof installedErrors];

export interface IInstalledController {
  listInstalledGames: () => Promise<
    ControllerResult<IInstalledGame[], InstalledError>
  >;
  pickProgram: () => Promise<ControllerResult<IProgram | null, InstalledError>>;
  readProgramImages: (
    program: string,
  ) => Promise<ControllerResult<IProgramImages, InstalledError>>;
}
