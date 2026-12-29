import * as models from "@/core/models/tray";

import { trayErrors } from "./tray.errors";
import { ITrayController } from "./tray.types";

export const setTray: ITrayController["setTray"] = async (choice) => {
  try {
    await models.setTray(choice);
    return { message: "Tray changed", payload: null };
  } catch (error) {
    console.error("setTray failed:", error);
    return { error: trayErrors.notChanged };
  }
};

export const showWindow: ITrayController["showWindow"] = async () => {
  try {
    await models.showWindow();
    return { message: "Window shown", payload: null };
  } catch (error) {
    console.error("showWindow failed:", error);
    return { error: trayErrors.notShown };
  }
};
