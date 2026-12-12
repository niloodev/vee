import type { LibraryModule } from "@/modules/library/library.types";

import { MediaPage } from "./components/pages";
import { mediaNav } from "./media.constants";
import { mediaLibrary } from "./media.library";

export const mediaModule: LibraryModule = {
  id: "media",
  label: "Media",
  icon: "play",
  domain: "media",
  defaultTabId: "library",
  Page: MediaPage,
  nav: mediaNav,
  library: mediaLibrary,
};
