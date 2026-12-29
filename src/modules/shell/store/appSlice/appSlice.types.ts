import type { ReactNode } from "react";

import type { AccountSlice } from "@/modules/account/store/accountSlice";
import type { BackupsSlice } from "@/modules/backups/store/backupsSlice";
import type { GamesSlice } from "@/modules/games/store/gamesSlice";
import type { IntegrationsSlice } from "@/modules/integrations/store/integrationsSlice";
import type { LibrarySlice } from "@/modules/library/store/librarySlice";
import type { McpSlice } from "@/modules/mcp/store/mcpSlice";
import type { MediaSlice } from "@/modules/media/store/mediaSlice";
import type { NavSlice } from "@/modules/shell/store/navSlice";
import type { ItemsSlice } from "@/modules/shell/store/itemsSlice";
import type { UiSlice } from "@/modules/shell/store/uiSlice";
import type { UpdatesSlice } from "@/modules/updates/store/updatesSlice";

import type { createAppStore } from "./appSlice";

export type AppStore = AccountSlice &
  BackupsSlice &
  GamesSlice &
  IntegrationsSlice &
  LibrarySlice &
  McpSlice &
  MediaSlice &
  NavSlice &
  ItemsSlice &
  UiSlice &
  UpdatesSlice;

export type AppStoreApi = ReturnType<typeof createAppStore>;

export interface AppStoreProviderProps {
  children: ReactNode;
}
