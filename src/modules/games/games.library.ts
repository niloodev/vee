import type { LibraryConfig } from "@/modules/library/library.types";
import { isGame } from "@/modules/library/library.utils";

import { messages } from "./games.messages";
import { buildGamesDashboard, toGameCard } from "./dashboard/gamesDashboard";

export const gamesLibrary: LibraryConfig = {
  domain: "games",
  label: messages.games,
  noun: { one: messages.one, many: messages.many },
  searchLabel: messages.search,
  addLabel: messages.add,
  gridTitle: messages.all,
  emptyLabel: messages.none,
  emptyHint: messages.emptyHint,
  types: [],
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
  },
  buildDashboard: buildGamesDashboard,
  toCards: (items) => items.filter(isGame).map(toGameCard),
};
