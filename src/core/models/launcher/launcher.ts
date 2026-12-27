import { invoke } from "@tauri-apps/api/core";

import { ILauncherModels } from "./launcher.types";

const launchGame: ILauncherModels["launchGame"] = ({ program, args }) =>
  invoke("launch_game", { program, args });

export { launchGame };
