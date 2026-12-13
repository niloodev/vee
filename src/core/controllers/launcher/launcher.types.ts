import { ControllerResult } from "@/core/controllers/controllers.types";
import { LaunchCommand } from "@/core/models/launcher";

import { launcherErrors } from "./launcher.errors";

export type LauncherError =
  (typeof launcherErrors)[keyof typeof launcherErrors];

export interface ILauncherController {
  launchGame: (
    command: LaunchCommand,
  ) => Promise<ControllerResult<null, LauncherError>>;
  pickRom: () => Promise<ControllerResult<string | null, LauncherError>>;
}
