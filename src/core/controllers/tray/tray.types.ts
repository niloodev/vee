import { ControllerResult } from "@/core/controllers/controllers.types";
import { TrayChoice } from "@/core/models/tray";

import { trayErrors } from "./tray.errors";

export type TrayError = (typeof trayErrors)[keyof typeof trayErrors];

export interface ITrayController {
  setTray: (choice: TrayChoice) => Promise<ControllerResult<null, TrayError>>;
  showWindow: () => Promise<ControllerResult<null, TrayError>>;
}
