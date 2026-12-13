import {
  launchGame as launchGameModel,
  pickRom as pickRomModel,
} from "@/core/models/launcher";

import { launcherErrors } from "./launcher.errors";
import { ILauncherController, LauncherError } from "./launcher.types";

const translate = (error: unknown): LauncherError =>
  typeof error === "string" && error in launcherErrors
    ? launcherErrors[error as keyof typeof launcherErrors]
    : launcherErrors.failed;

export const launchGame: ILauncherController["launchGame"] = async (
  command,
) => {
  try {
    await launchGameModel(command);
    return { message: "Game launched", payload: null };
  } catch (error) {
    console.error("launchGame failed:", error);
    return { error: translate(error) };
  }
};

export const pickRom: ILauncherController["pickRom"] = async () => {
  try {
    return { message: "File picked", payload: await pickRomModel() };
  } catch (error) {
    console.error("pickRom failed:", error);
    return { error: launcherErrors.pickerNotOpened };
  }
};
