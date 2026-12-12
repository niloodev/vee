import type { IItem } from "@/core/models/items";
import type { LibraryConfig } from "@/modules/library/library.types";
import { isMedia, typeTab } from "@/modules/library/library.utils";

import { buildMediaDashboard, toMediaCard } from "./dashboard/mediaDashboard";
import { MEDIA_TYPE_OPTIONS } from "./media.constants";

const ofStatus = (status: string) => (item: IItem) => item.status === status;

export const mediaLibrary: LibraryConfig = {
  domain: "media",
  label: "Media",
  noun: { one: "title", many: "titles" },
  searchLabel: "Search your library",
  addLabel: "Add title",
  gridTitle: "All titles",
  emptyLabel: "No titles",
  emptyHint: "Nothing here yet.",
  types: MEDIA_TYPE_OPTIONS,
  tabs: {
    library: {
      heading: "The library",
      subtitle: "Everything you're tracking",
      matches: (item) => item.status !== "archived",
    },
    watching: {
      heading: "Watching",
      subtitle: "Pick up where you left off",
      matches: ofStatus("watching"),
    },
    backlog: {
      heading: "Backlog",
      subtitle: "Queued up for later",
      matches: ofStatus("backlog"),
    },
    completed: {
      heading: "Completed",
      subtitle: "Done and rated",
      matches: ofStatus("completed"),
    },
    dropped: {
      heading: "Dropped",
      subtitle: "Not for you, at least for now",
      matches: ofStatus("dropped"),
    },
    archived: {
      heading: "Archived",
      subtitle: "Out of sight, kept on record",
      matches: ofStatus("archived"),
    },
    series: typeTab("Series"),
    film: typeTab("Film"),
    podcast: typeTab("Podcast"),
    "video-series": typeTab("Video series"),
  },
  buildDashboard: buildMediaDashboard,
  toCards: (items) => items.filter(isMedia).map(toMediaCard),
};
