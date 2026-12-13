import type { IItem } from "@/core/models/items";
import type { LibraryConfig } from "@/modules/library/library.types";
import { isMedia, typeTab } from "@/modules/library/library.utils";

import { messages } from "./media.messages";
import { buildMediaDashboard, toMediaCard } from "./dashboard/mediaDashboard";
import { MEDIA_TYPE_OPTIONS } from "./media.constants";

const ofStatus = (status: string) => (item: IItem) => item.status === status;

export const mediaLibrary: LibraryConfig = {
  domain: "media",
  label: messages.media,
  noun: { one: messages.one, many: messages.many },
  searchLabel: messages.search,
  addLabel: messages.add,
  gridTitle: messages.all,
  emptyLabel: messages.none,
  emptyHint: messages.emptyHint,
  types: MEDIA_TYPE_OPTIONS,
  tabs: {
    library: {
      heading: messages.heading,
      subtitle: messages.librarySubtitle,
      matches: (item) => item.status !== "archived",
    },
    watching: {
      heading: messages.watching,
      subtitle: messages.watchingSubtitle,
      matches: ofStatus("watching"),
    },
    backlog: {
      heading: messages.backlog,
      subtitle: messages.backlogSubtitle,
      matches: ofStatus("backlog"),
    },
    completed: {
      heading: messages.completed,
      subtitle: messages.completedSubtitle,
      matches: ofStatus("completed"),
    },
    dropped: {
      heading: messages.dropped,
      subtitle: messages.droppedSubtitle,
      matches: ofStatus("dropped"),
    },
    archived: {
      heading: messages.archived,
      subtitle: messages.archivedSubtitle,
      matches: ofStatus("archived"),
    },
    series: typeTab("Series", messages.series),
    film: typeTab("Film", messages.film),
    podcast: typeTab("Podcast", messages.podcast),
    "video-series": typeTab("Video series", messages.videoSeries),
  },
  buildDashboard: buildMediaDashboard,
  toCards: (items, t) =>
    items.filter(isMedia).map((item) => toMediaCard(item, t)),
};
