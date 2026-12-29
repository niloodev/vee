import { createStore } from "zustand";

import { createAccountSlice } from "@/modules/account/store/accountSlice";
import { createBackupsSlice } from "@/modules/backups/store/backupsSlice";
import { createGamesSlice } from "@/modules/games/store/gamesSlice";
import { createIntegrationsSlice } from "@/modules/integrations/store/integrationsSlice";
import { createLibrarySlice } from "@/modules/library/store/librarySlice";
import { createMcpSlice } from "@/modules/mcp/store/mcpSlice";
import { createMediaSlice } from "@/modules/media/store/mediaSlice";
import { createNavSlice } from "@/modules/shell/store/navSlice";
import { createItemsSlice } from "@/modules/shell/store/itemsSlice";
import { createUiSlice } from "@/modules/shell/store/uiSlice";
import { createUpdatesSlice } from "@/modules/updates/store/updatesSlice";

import type { AppStore } from "./appSlice.types";

export const createAppStore = () =>
  createStore<AppStore>()((...args) => ({
    ...createAccountSlice(...args),
    ...createBackupsSlice(...args),
    ...createGamesSlice(...args),
    ...createIntegrationsSlice(...args),
    ...createLibrarySlice(...args),
    ...createMcpSlice(...args),
    ...createMediaSlice(...args),
    ...createNavSlice(...args),
    ...createItemsSlice(...args),
    ...createUiSlice(...args),
    ...createUpdatesSlice(...args),
  }));
