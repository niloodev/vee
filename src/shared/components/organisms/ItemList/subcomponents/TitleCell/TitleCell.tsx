import { VisuallyHidden } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";

import type { TitleCellProps } from "./TitleCell.types";

export function TitleCell({ card, onOpen }: TitleCellProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden
        className="h-5 w-[3px] flex-none rounded-full"
        style={{
          background: card.color
            ? `color-mix(in srgb, ${card.color} 70%, transparent)`
            : "transparent",
        }}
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
      {card.year !== undefined && (
        <span className="text-[12px] text-text-dim">{card.year}</span>
      )}
    </div>
  );
}
