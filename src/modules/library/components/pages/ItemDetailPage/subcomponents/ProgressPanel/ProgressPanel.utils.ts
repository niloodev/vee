import type { IMediaItem } from "@/core/models/items";
import { UNIT_LABELS, unitLabel } from "@/modules/library/library.messages";
import { perLocale } from "@/shared/i18n";

import { EPISODE, messages, VIDEO } from "./ProgressPanel.messages";

export const describeProgress = (item: IMediaItem) => {
  const isFilm = item.type === "Film";
  const noun = item.type === "Video series" ? VIDEO : EPISODE;
  const left = item.total - item.value;
  const isDone = item.total > 0 && item.value >= item.total;

  const footer = () => {
    if (!isFilm && item.epDuration === 0) return noun.setLength;
    if (item.total > 0 && !isDone)
      return messages.left(left, unitLabel(item.unit, left));
    return null;
  };

  const openEnded = (isFilm ? messages.noRuntime : messages.ongoing)(
    item.value,
    unitLabel(item.unit, item.value),
  );

  return {
    isFilm,
    isDone,
    isAtStart: item.value === 0 && item.epMinute === 0,
    isWatched: item.status === "completed" && (isDone || item.total === 0),
    noun,
    isArchived: item.status === "archived",
    heading: isFilm ? messages.runtime : noun.heading,
    openEnded,
    bar:
      item.total > 0
        ? {
            value: item.value,
            max: item.total,
            text: perLocale(
              (locale) =>
                `${item.value}/${item.total} ${UNIT_LABELS[item.unit][locale]}`,
            ),
          }
        : { value: undefined, max: undefined, text: openEnded },
    position:
      item.epDuration > 0
        ? messages.position(item.epMinute, item.epDuration)
        : messages.minutesIn(item.epMinute),
    stepBack: item.epMinute > 0 && !isDone ? 0 : -1,
    footer: footer(),
  };
};
