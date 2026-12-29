import { invoke } from "@tauri-apps/api/core";

import { ITrayModels } from "./tray.types";

const setTray: ITrayModels["setTray"] = (choice) =>
  invoke("set_tray", { ...choice });

const showWindow: ITrayModels["showWindow"] = () => invoke("show_window");

export { setTray, showWindow };
