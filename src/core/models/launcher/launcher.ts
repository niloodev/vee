import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

import { ILauncherModels } from "./launcher.types";

const launchGame: ILauncherModels["launchGame"] = ({ program, args, rom }) =>
  invoke("launch_game", { program, args, rom });

const pickRom: ILauncherModels["pickRom"] = () =>
  open({ multiple: false, directory: false });

export { launchGame, pickRom };
