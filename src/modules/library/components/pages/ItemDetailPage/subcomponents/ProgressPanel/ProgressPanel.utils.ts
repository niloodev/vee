import type { IMediaItem } from "@/core/models/items";

export const describeProgress = (item: IMediaItem) => {
  const isFilm = item.type === "Film";
  const noun = item.type === "Video series" ? "video" : "episode";
  const isDone = item.total > 0 && item.value >= item.total;

  const footer = () => {
    if (!isFilm && item.epDuration === 0)
      return `Set the length of each ${noun} in Edit to count your hours.`;
    if (item.total > 0 && !isDone)
      return `${item.total - item.value} ${item.unit} left`;
    return "";
  };

  return {
    isFilm,
    isDone,
    isAtStart: item.value === 0 && item.epMinute === 0,
    isWatched: item.status === "completed" && (isDone || item.total === 0),
    noun,
    isArchived: item.status === "archived",
    heading: isFilm ? "Runtime" : `${noun}s`,
    openEnded: `${item.value} ${item.unit}, ${isFilm ? "no runtime set" : "ongoing"}`,
    position:
      item.epDuration > 0
        ? `${item.epMinute} of ${item.epDuration} min`
        : `${item.epMinute} min in`,
    stepBack: item.epMinute > 0 && !isDone ? 0 : -1,
    footer: footer(),
  };
};
