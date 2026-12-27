import type { IAccount } from "@/core/models/account";
import { INTEGRATIONS_TAB } from "@/modules/integrations/integrations.constants";
import { integrationMessages } from "@/modules/integrations/integrations.messages";
import { colorNames } from "@/shared/components/molecules";
import type { ColorPreset } from "@/shared/components/molecules";

import { messages } from "./AccountModal.messages";
import type { AccountTabDef } from "./AccountModal.types";

export const ACCOUNT_TABS: AccountTabDef[] = [
  { id: "profile", label: messages.profile, icon: "user" },
  {
    id: INTEGRATIONS_TAB,
    label: integrationMessages.integrations,
    icon: "refresh",
  },
  { id: "games", label: messages.games, icon: "gamepad" },
  { id: "theme", label: messages.theme, icon: "layers" },
  { id: "mcp", label: messages.mcp, icon: "terminal" },
  { id: "data", label: messages.data, icon: "folder" },
  { id: "about", label: messages.about, icon: "info" },
];

export const MEDIA_PRESETS: ColorPreset[] = [
  { value: "#4ee98a", label: colorNames.green },
  { value: "#6bffa3", label: colorNames.mint },
  { value: "#5cc8e8", label: colorNames.cyan },
  { value: "#f5c451", label: colorNames.amber },
  { value: "#e16bd0", label: colorNames.magenta },
  { value: "#ff6b6b", label: colorNames.red },
];

export const GAMES_PRESETS: ColorPreset[] = [
  { value: "#4d8bff", label: colorNames.blue },
  { value: "#7aa8ff", label: colorNames.skyBlue },
  { value: "#a06bff", label: colorNames.purple },
  { value: "#5cc8e8", label: colorNames.cyan },
  { value: "#4ee98a", label: colorNames.green },
  { value: "#e16bd0", label: colorNames.magenta },
];

export const EMPTY_ACCOUNT: IAccount = {
  username: "",
  displayName: "",
  avatar: "",
  mediaColor: "",
  gamesColor: "",
  mcpEnabled: false,
  mcpKey: "",
  emulator: "",
  emulatorArgs: "",
  tmdbToken: "",
  steamGridDbKey: "",
  language: "",
  checkUpdates: true,
};
