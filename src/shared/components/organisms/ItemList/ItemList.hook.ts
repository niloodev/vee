import type { DataColumn } from "@niloodev/frog-ui";
import { createElement, useMemo } from "react";

import { StatusBadge } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import type { CardModel } from "@/shared/types";

import { messages } from "./ItemList.messages";
import type { ItemListProps } from "./ItemList.types";
import { DetailCell, RatingCell, TitleCell } from "./subcomponents";

export function useItemList({ onOpen }: Pick<ItemListProps, "onOpen">) {
  const t = useText();

  const columns = useMemo<DataColumn<CardModel>[]>(
    () => [
      {
        id: "title",
        label: t(messages.title),
        render: (card) => createElement(TitleCell, { card, onOpen }),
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
        width: "13rem",
        render: (card) => createElement(DetailCell, { card }),
      },
      {
        id: "rating",
        label: t(messages.rating),
        width: "7rem",
        render: (card) => createElement(RatingCell, { card }),
      },
    ],
    [t, onOpen],
  );

  return { columns, caption: t(messages.caption) };
}
