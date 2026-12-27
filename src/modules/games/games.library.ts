import type { LibraryConfig } from "@/modules/library/library.types";
import { isGame, typeTab } from "@/modules/library/library.utils";

import { messages } from "./games.messages";
import { buildGamesDashboard, toGameCard } from "./dashboard/gamesDashboard";
import { GAME_TYPE_OPTIONS } from "./games.constants";

export const gamesLibrary: LibraryConfig = {
  domain: "games",
  label: messages.games,
  noun: { one: messages.one, many: messages.many },
  searchLabel: messages.search,
  addLabel: messages.add,
  gridTitle: messages.all,
  emptyLabel: messages.none,
  emptyHint: messages.emptyHint,
  types: GAME_TYPE_OPTIONS,
  tabs: {
    library: {
      heading: messages.heading,
      subtitle: messages.librarySubtitle,
      matches: (item) => item.status !== "archived",
    },
    installed: {
      heading: messages.installed,
      subtitle: messages.installedSubtitle,
      matches: (item) => item.status === "installed",
    },
    uninstalled: {
      heading: messages.uninstalled,
      subtitle: messages.uninstalledSubtitle,
      matches: (item) => item.status === "uninstalled",
      emptyHint: messages.uninstalledHint,
    },
    archived: {
      heading: messages.archived,
      subtitle: messages.archivedSubtitle,
      matches: (item) => item.status === "archived",
    },
    native: typeTab("Native", messages.native),
    emulated: typeTab("Emulated", messages.emulated),
  },
  buildDashboard: buildGamesDashboard,
  toCards: (items, t) =>
    items.filter(isGame).map((item) => toGameCard(item, t)),
};
