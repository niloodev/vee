import {
  listInstalledGames as listInstalledGamesModel,
  pickProgram as pickProgramModel,
  readProgramImages as readProgramImagesModel,
} from "@/core/models/installed";

import { installedErrors } from "./installed.errors";
import { IInstalledController } from "./installed.types";

export const listInstalledGames: IInstalledController["listInstalledGames"] =
  async () => {
    try {
      return {
        message: "Games listed",
        payload: await listInstalledGamesModel(),
      };
    } catch (error) {
      console.error("listInstalledGames failed:", error);
      return { error: installedErrors.gamesNotListed };
    }
  };

export const pickProgram: IInstalledController["pickProgram"] = async () => {
  try {
    return { message: "Program picked", payload: await pickProgramModel() };
  } catch (error) {
    console.error("pickProgram failed:", error);
    return {
      error:
        error === "notSupported"
          ? installedErrors.notSupported
          : installedErrors.pickerNotOpened,
    };
  }
};

export const readProgramImages: IInstalledController["readProgramImages"] =
  async (program) => {
    try {
      return {
        message: "Images read",
        payload: await readProgramImagesModel(program),
      };
    } catch (error) {
      console.error("readProgramImages failed:", error);
      return { error: installedErrors.imagesNotRead };
    }
  };
