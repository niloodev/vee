import { Rating } from "@niloodev/frog-ui";

import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "../../ItemList.messages";
import type { CellProps } from "../../ItemList.types";

export function RatingCell({ card }: CellProps) {
  const t = useText();

  return (
    <Rating
      readOnly
      label={t(messages.rating)}
      size="sm"
      emptyLabel={t(messages.unrated)}
      scoreLabel={(score, max) => t(frogMessages.score(score, max))}
      value={card.rating}
      showValue={card.rating === 0}
    />
  );
}
