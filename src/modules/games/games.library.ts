import type { LibraryConfig } from "@/modules/library/library.types";
import { isGame, typeTab } from "@/modules/library/library.utils";

import { buildGamesDashboard, toGameCard } from "./dashboard/gamesDashboard";
import { GAME_TYPE_OPTIONS } from "./games.constants";

export const gamesLibrary: LibraryConfig = {
  domain: "games",
  label: "Games",
  noun: { one: "game", many: "games" },
  searchLabel: "Search your games",
  addLabel: "Add game",
  gridTitle: "All games",
  emptyLabel: "No games",
  emptyHint: "Nothing here yet.",
  types: GAME_TYPE_OPTIONS,
  tabs: {
    library: {
      heading: "Game Library",
      subtitle: "Everything in your collection",
      matches: (item) => item.status !== "archived",
    },
    installed: {
      heading: "Installed",
      subtitle: "On disk",
      matches: (item) => item.status === "installed",
    },
    archived: {
      heading: "Archived",
      subtitle: "Uninstalled, kept on record",
      matches: (item) => item.status === "archived",
    },
    native: typeTab("Native"),
    emulated: typeTab("Emulated"),
  },
  buildDashboard: buildGamesDashboard,
  toCards: (items) => items.filter(isGame).map(toGameCard),
};
