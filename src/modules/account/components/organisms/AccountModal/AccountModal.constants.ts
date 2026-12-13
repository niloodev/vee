import type { IAccount } from "@/core/models/account";

import { messages } from "./AccountModal.messages";
import type { AccountTabDef } from "./AccountModal.types";

export const ACCOUNT_TABS: AccountTabDef[] = [
  { id: "profile", label: messages.profile, icon: "settings" },
  { id: "games", label: messages.games, icon: "gamepad" },
  { id: "covers", label: messages.covers, icon: "image" },
  { id: "theme", label: messages.theme, icon: "layers" },
  { id: "mcp", label: messages.mcp, icon: "terminal" },
  { id: "data", label: messages.data, icon: "folder" },
];

export const MEDIA_PRESETS = [
  "#4ee98a",
  "#6bffa3",
  "#5cc8e8",
  "#f5c451",
  "#e16bd0",
  "#ff6b6b",
];

export const GAMES_PRESETS = [
  "#4d8bff",
  "#7aa8ff",
  "#a06bff",
  "#5cc8e8",
  "#4ee98a",
  "#e16bd0",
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
};
