import type { LibraryModule } from "@/modules/library/library.types";

import { messages } from "./games.messages";
import { GamesPage } from "./components/pages";
import { gamesNav } from "./games.constants";
import { gamesLibrary } from "./games.library";

export const gamesModule: LibraryModule = {
  id: "games",
  label: messages.games,
  icon: "gamepad",
  domain: "games",
  defaultTabId: "library",
  Page: GamesPage,
  nav: gamesNav,
  library: gamesLibrary,
};
