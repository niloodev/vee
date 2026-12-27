import type { DataColumn } from "@niloodev/frog-ui";
import { createElement, useMemo } from "react";

import { StatusBadge } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import type { CardModel } from "@/shared/types";

import { messages } from "./ItemList.messages";
import type { ItemListProps } from "./ItemList.types";
import {
  ActionsCell,
  DetailCell,
  RatingCell,
  TitleCell,
} from "./subcomponents";

export function useItemList({ menuOf }: Pick<ItemListProps, "menuOf">) {
  const t = useText();

  const columns = useMemo<DataColumn<CardModel>[]>(
    () => [
      {
        id: "title",
        label: t(messages.title),
        value: (card) => card.title,
        width: "16rem",
        overflow: "truncate",
        render: (card) => createElement(TitleCell, { card }),
      },
      {
        id: "status",
        label: t(messages.status),
        width: "9rem",
        render: (card) => createElement(StatusBadge, { status: card.status }),
      },
      {
        id: "detail",
        label: t(messages.detail),
        value: (card) => card.detail,
        width: "9rem",
        overflow: "truncate",
        render: (card) => createElement(DetailCell, { card }),
      },
      {
        id: "rating",
        label: t(messages.rating),
        width: "7rem",
        render: (card) => createElement(RatingCell, { card }),
      },
      {
        id: "actions",
        label: t(messages.actions),
        width: "4.5rem",
        align: "end",
        render: (card) => createElement(ActionsCell, { card, menuOf }),
      },
    ],
    [t, menuOf],
  );

  return { columns, caption: t(messages.caption) };
}
