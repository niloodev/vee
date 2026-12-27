import { VisuallyHidden } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";

import type { CellProps } from "../../ItemList.types";

export function TitleCell({ card }: CellProps) {
  return (
    <span
      data-open-item={card.id}
      className="flex w-full min-w-0 items-center gap-2.5"
    >
      {card.typeChip && (
        <Icon name={card.typeChip.icon} size={16} className="flex-none" />
      )}
      <span className="truncate text-[14px] text-text-strong">
        {card.title}
      </span>
      {card.year !== undefined && (
        <span className="flex-none text-[12px] text-text-dim">{card.year}</span>
      )}
      {card.typeChip && <VisuallyHidden>{card.typeChip.label}</VisuallyHidden>}
    </span>
  );
}
