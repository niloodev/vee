import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

import { ILauncherModels } from "./launcher.types";

const launchGame: ILauncherModels["launchGame"] = ({ program, args, rom }) =>
  invoke("launch_game", { program, args, rom });

const pickFile: ILauncherModels["pickFile"] = (kind) =>
  open({
    multiple: false,
    directory: false,
    filters:
      kind === "program" ? [{ name: "Programs", extensions: ["exe"] }] : [],
  });

export { launchGame, pickFile };
