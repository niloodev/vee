import { invoke } from "@tauri-apps/api/core";

import { ILauncherModels } from "./launcher.types";

const launchGame: ILauncherModels["launchGame"] = ({ program, args, uid }) =>
  invoke("launch_game", { program, args, uid });

export { launchGame };
