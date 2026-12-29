import { Rating } from "@niloodev/frog-ui";

import { RATING_STEP } from "@/core/models/items";
import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "./RatingField.messages";
import type { RatingFieldProps } from "./RatingField.types";

/** The clearable Rating of frog-ui, by half stars, in the size and words of Vee, with the value written beside it (the empty label at zero). */
export function RatingField({
  label,
  value,
  onValueChange,
  emptyLabel,
  clearLabel,
  showLabel = false,
}: RatingFieldProps) {
  const t = useText();

  return (
    <Rating
      label={label}
      showLabel={showLabel}
      clearable
      size="md"
      showValue
      emptyLabel={emptyLabel}
      step={RATING_STEP}
      clearLabel={clearLabel ?? t(messages.clear)}
      clearHint={t(messages.clearHint)}
      scoreLabel={(score, max) => t(frogMessages.score(score, max))}
      value={value}
      onValueChange={onValueChange}
    />
  );
}
