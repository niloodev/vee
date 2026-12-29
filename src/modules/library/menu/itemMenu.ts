import type { MenuEntry } from "@niloodev/frog-ui";

import { MAX_RATING, MEDIA_STATUSES } from "@/core/models/items";
import type { IItem, IMediaItem } from "@/core/models/items";
import { RATINGS } from "@/modules/library/library.constants";
import {
  fieldMessages,
  itemMessages,
} from "@/modules/library/library.messages";
import {
  canHaveShortcut,
  canLaunch,
  describeProgress,
} from "@/modules/library/rules";
import { STATUS_LABELS } from "@/shared/components/atoms";
import { frogMessages } from "@/shared/i18n";
import type { Translate } from "@/shared/i18n";
import type { MenuContent } from "@/shared/types";

import type { ItemMenuActions, MediaMenuActions } from "./itemMenu.types";
import { choiceMenu, menuIcon, withLines } from "./menu.utils";

const progressEntries = (
  item: IMediaItem,
  t: Translate,
  { stepEpisodes, finish }: MediaMenuActions,
): MenuEntry[] => {
  const { isFilm, isDone, isWatched, isAtStart, noun, stepBack } =
    describeProgress(item);
  const forward = isFilm
    ? !isWatched && { label: t(itemMessages.markWatched), onSelect: finish }
    : !isDone && {
        label: t(noun.finish(item.value + 1)),
        onSelect: () => stepEpisodes(1),
      };

  return [
    ...(forward ? [{ ...forward, icon: menuIcon("check") }] : []),
    ...(isFilm || isAtStart
      ? []
      : [
          {
            label: t(stepBack === 0 ? noun.backToStart : noun.backOne),
            icon: menuIcon("undo"),
            onSelect: () => stepEpisodes(stepBack),
          },
        ]),
  ];
};

const statusEntries = (
  item: IMediaItem,
  t: Translate,
  { changeStatus }: MediaMenuActions,
): MenuEntry[] => [
  { type: "heading", label: t(itemMessages.status), single: true },
  ...MEDIA_STATUSES.filter((status) => status !== "archived").map((status) => ({
    label: t(STATUS_LABELS[status]),
    checked: item.status === status,
    onSelect: () => {
      if (item.status !== status) changeStatus(status);
    },
  })),
];

const ratingEntry = (
  { rating }: IItem,
  t: Translate,
  onChoose: (rating: number) => void,
) =>
  choiceMenu(
    {
      label: t(fieldMessages.rating),
      icon: "star",
      options: RATINGS.map((value) => ({
        value,
        label: t(
          value === 0
            ? fieldMessages.noRating
            : frogMessages.score(value, MAX_RATING),
        ),
      })),
      value: rating,
      onChoose,
    },
    t,
  );

/** What can be done with an item, for the right click and for the button of its card. */
export const itemMenu = (
  item: IItem,
  t: Translate,
  actions: ItemMenuActions,
): MenuContent => {
  const isArchived = item.status === "archived";
  const isTracked = item.domain === "media" && !isArchived;
  const { open, back } = actions;

  const main: MenuEntry[] = [
    ...(back ? [{ ...back, icon: menuIcon("chevronLeft") }] : []),
    ...(item.domain === "games" && canLaunch(item)
      ? [
          {
            label: t(itemMessages.launch),
            icon: menuIcon("play"),
            onSelect: actions.launch,
          },
        ]
      : []),
    ...(open
      ? [
          {
            label: t(itemMessages.open),
            icon: menuIcon("chevronRight"),
            onSelect: open,
          },
        ]
      : []),
    ...(actions.outside
      ? [{ ...actions.outside, icon: menuIcon("externalLink") }]
      : []),
    {
      label: t(itemMessages.edit),
      icon: menuIcon("pencil"),
      onSelect: actions.edit,
    },
    ...(canHaveShortcut(item)
      ? [
          {
            label: t(itemMessages.shortcuts),
            icon: menuIcon("monitor"),
            onSelect: actions.openShortcuts,
          },
        ]
      : []),
    ratingEntry(item, t, actions.rate),
  ];

  return {
    label: item.title,
    items: withLines([
      main,
      isTracked ? progressEntries(item, t, actions) : [],
      isTracked ? statusEntries(item, t, actions) : [],
      [
        isArchived
          ? {
              label: t(itemMessages.restore),
              icon: menuIcon("refresh"),
              onSelect: actions.restore,
            }
          : {
              label: t(itemMessages.archive),
              icon: menuIcon("archive"),
              onSelect: actions.archive,
            },
        {
          label: t(itemMessages.delete),
          icon: menuIcon("trash"),
          danger: true,
          onSelect: actions.askToDelete,
        },
      ],
    ]),
  };
};
