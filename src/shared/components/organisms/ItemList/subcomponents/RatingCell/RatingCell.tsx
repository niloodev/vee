import { Rating } from "@niloodev/frog-ui";

import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "../../ItemList.messages";
import type { CellProps } from "../../ItemList.types";

export function RatingCell({ card }: CellProps) {
  const t = useText();

  return card.rating > 0 ? (
    <Rating
      readOnly
      label={t(messages.rating)}
      size="sm"
      scoreLabel={(score, max) => t(frogMessages.score(score, max))}
      value={card.rating}
    />
  ) : (
    <span className="text-[12px] text-text-dim">{t(messages.unrated)}</span>
  );
}
