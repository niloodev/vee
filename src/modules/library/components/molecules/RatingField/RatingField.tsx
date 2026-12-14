"use client";

import { useId } from "react";
import { Rating, VisuallyHidden } from "@niloodev/frog-ui";

import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "./RatingField.messages";
import type { RatingFieldProps } from "./RatingField.types";

/** The clearable Rating of frog-ui, in the size and words of Vee, with the value written beside it (the empty label at zero) and the keys that clear it told to the screen reader until the package says it (docs/FROG-UI-NEXT.md #36). */
export function RatingField({
  label,
  value,
  onValueChange,
  emptyLabel,
  showLabel = false,
}: RatingFieldProps) {
  const t = useText();
  const hintId = useId();

  return (
    <>
      <Rating
        label={label}
        showLabel={showLabel}
        clearable
        size="md"
        showValue
        emptyLabel={emptyLabel}
        aria-describedby={hintId}
        scoreLabel={(score, max) => t(frogMessages.score(score, max))}
        value={value}
        onValueChange={onValueChange}
      />
      <VisuallyHidden id={hintId}>{t(messages.clearHint)}</VisuallyHidden>
    </>
  );
}
