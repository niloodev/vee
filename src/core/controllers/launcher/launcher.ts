import { launchGame as launchGameModel } from "@/core/models/launcher";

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
