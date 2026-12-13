import { ProgressBar, Rating } from "@niloodev/frog-ui";

import { StatusBadge, Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "./ItemList.messages";
import type { ItemListProps } from "./ItemList.types";

export function ItemList({ cards, onOpen }: ItemListProps) {
  const t = useText();

  return (
    <ul className="flex flex-col overflow-hidden rounded-md border border-border-default">
      {cards.map((card) => (
        <li
          key={card.id}
          style={
            card.color
              ? {
                  boxShadow: `inset 3px 0 0 color-mix(in srgb, ${card.color} 70%, transparent)`,
                }
              : undefined
          }
          className="relative grid grid-cols-[minmax(0,1fr)_130px_200px_100px] items-center gap-4 border-b border-border-default bg-surface-card px-4 py-3 transition-colors last:border-b-0 hover:bg-surface-raised"
        >
          <button
            type="button"
            aria-label={t(messages.open(card.title))}
            data-open-item={card.id}
            onClick={() => onOpen(card.id)}
            className="absolute inset-0 cursor-pointer focus-visible:-outline-offset-2"
          />
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex" style={{ color: card.typeChip.color }}>
              <Icon name={card.typeChip.icon} size={16} />
              <span className="sr-only">{card.typeChip.label}</span>
            </span>
            <span className="truncate text-[14px] text-text-strong">
              {card.title}
            </span>
            {card.year && (
              <span className="text-[11px] text-text-dim">{card.year}</span>
            )}
          </div>
          <span>
            <StatusBadge status={card.status} />
          </span>
          {card.progress ? (
            <ProgressBar
              variant="bar"
              size="sm"
              aria-label={t(messages.progress)}
              value={card.progress.total > 0 ? card.progress.value : undefined}
              max={card.progress.total}
              valueText={`${card.progress.value}/${card.progress.total} ${card.progress.unit}`}
            />
          ) : (
            <span className="truncate text-[11px] text-text-dim">
              {card.meta ?? card.subtitle}
            </span>
          )}
          {card.rating > 0 ? (
            <Rating
              readOnly
              label={t(messages.rating)}
              size="sm"
              scoreLabel={(score, max) => t(frogMessages.score(score, max))}
              value={card.rating}
            />
          ) : (
            <span className="text-[11px] text-text-dim">
              {t(messages.unrated)}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
