"use client";

import { Button, Rating } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";

import { useRatingField } from "./RatingField.hook";
import type { RatingFieldProps } from "./RatingField.types";

/** The clearable Rating of frog-ui, plus a button back to no rating, which the keyboard cannot reach in the package yet (docs/FROG-UI.md #26). */
export function RatingField({
  label,
  value,
  onValueChange,
  clearLabel,
  showLabel = false,
}: RatingFieldProps) {
  const t = useText();
  const { clear } = useRatingField({ onValueChange });

  return (
    <div className="flex items-end gap-2">
      <Rating
        label={label}
        showLabel={showLabel}
        clearable
        size="md"
        scoreLabel={(score, max) => t(frogMessages.score(score, max))}
        value={value}
        onValueChange={onValueChange}
      />
      <Button
        disabled={value === 0}
        variant="ghost"
        size="sm"
        icon={<Icon name="x" size={14} />}
        onClick={clear}
      >
        {clearLabel}
      </Button>
    </div>
  );
}
