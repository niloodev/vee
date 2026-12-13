"use client";

import { Button, Rating, Text } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";

import { useRatingField } from "./RatingField.hook";
import type { RatingFieldProps } from "./RatingField.types";

/** The Rating of frog-ui with a way back to no rating, which the package does not have yet. */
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
    <div className="flex flex-col gap-2">
      {showLabel && (
        <Text as="span" size="sm" color="dim" aria-hidden>
          {label}
        </Text>
      )}
      <div className="flex items-center gap-2">
        <Rating
          label={label}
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
    </div>
  );
}
