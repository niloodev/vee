import type { ModuleNavSection } from "@/shared/types";

import { messages } from "./games.messages";

export const gamesNav: ModuleNavSection[] = [
  {
    items: [
      { id: "library", label: messages.library, icon: "grid" },
      { id: "installed", label: messages.installed, icon: "hardDrive" },
      { id: "uninstalled", label: messages.uninstalled, icon: "download" },
      { id: "archived", label: messages.archived, icon: "archive" },
    ],
  },
];
