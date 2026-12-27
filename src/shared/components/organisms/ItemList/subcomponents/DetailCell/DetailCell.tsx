import { ProgressBar } from "@niloodev/frog-ui";

import { useText } from "@/shared/i18n";

import { messages } from "../../ItemList.messages";
import type { CellProps } from "../../ItemList.types";

export function DetailCell({ card }: CellProps) {
  const t = useText();

  return card.progress ? (
    <ProgressBar
      variant="bar"
      size="sm"
      aria-label={t(messages.progress)}
      value={card.progress.value}
      max={card.progress.total}
      valueText={card.progress.text}
    />
  ) : (
    <span className="block truncate text-[12px] text-text-dim">
      {card.detail ?? card.subtitle}
    </span>
  );
}
