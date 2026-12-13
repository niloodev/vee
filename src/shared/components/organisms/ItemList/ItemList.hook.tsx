import { ProgressBar, Rating, VisuallyHidden } from "@niloodev/frog-ui";
import type { DataColumn } from "@niloodev/frog-ui";
import { useMemo } from "react";

import { Icon, StatusBadge } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import type { CardModel } from "@/shared/types";

import { messages } from "./ItemList.messages";
import type { ItemListProps } from "./ItemList.types";

export function useItemList({ onOpen }: Pick<ItemListProps, "onOpen">) {
  const t = useText();

  const columns = useMemo<DataColumn<CardModel>[]>(
    () => [
      {
        id: "title",
        label: t(messages.title),
        render: (card) => (
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="h-5 w-[3px] flex-none rounded-full"
              style={{ background: card.color ?? "transparent" }}
            />
            <Icon name={card.typeChip.icon} size={16} />
            <VisuallyHidden>{card.typeChip.label}</VisuallyHidden>
            <button
              type="button"
              data-open-item={card.id}
              title={card.title}
              onClick={() => onOpen(card.id)}
              className="block max-w-[28rem] cursor-pointer truncate text-left text-[14px] text-text-strong hover:underline"
            >
              {card.title}
            </button>
            {card.year && (
              <span className="text-[12px] text-text-dim">{card.year}</span>
            )}
          </div>
        ),
      },
      {
        id: "status",
        label: t(messages.status),
        width: "9rem",
        render: (card) => <StatusBadge status={card.status} />,
      },
      {
        id: "detail",
        label: t(messages.detail),
        width: "13rem",
        render: (card) =>
          card.progress ? (
            <ProgressBar
              variant="bar"
              size="sm"
              aria-label={t(messages.progress)}
              value={card.progress.value}
              max={card.progress.total}
              valueText={card.progress.text}
            />
          ) : (
            <span className="truncate text-[12px] text-text-dim">
              {card.meta ?? card.subtitle}
            </span>
          ),
      },
      {
        id: "rating",
        label: t(messages.rating),
        width: "7rem",
        render: (card) =>
          card.rating > 0 ? (
            <Rating
              readOnly
              label={t(messages.rating)}
              size="sm"
              scoreLabel={(score, max) => t(frogMessages.score(score, max))}
              value={card.rating}
            />
          ) : (
            <span className="text-[12px] text-text-dim">
              {t(messages.unrated)}
            </span>
          ),
      },
    ],
    [t, onOpen],
  );

  return {
    columns,
    caption: t(messages.caption),
    countLabel: (total: number) => t(messages.count(total)),
  };
}
