import { NumberInput } from "@niloodev/frog-ui";

import type { IItem } from "@/core/models/items";
import { MAX_YEAR } from "@/core/models/items";
import { RatingField } from "@/modules/library/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "../../ItemEditor.messages";
import type { ItemFieldsProps } from "../../ItemEditor.types";

export function YearAndRating({ draft, change }: ItemFieldsProps<IItem>) {
  const t = useText();

  return (
    <div className="grid grid-cols-[140px_1fr] items-start gap-4">
      <NumberInput
        label={t(messages.year)}
        min={0}
        max={MAX_YEAR}
        step={1}
        value={draft.year ?? null}
        increaseLabel={t(frogMessages.increase)}
        decreaseLabel={t(frogMessages.decrease)}
        onValueChange={(year) =>
          change({ year: year === null ? undefined : Math.trunc(year) })
        }
      />
      <RatingField
        showLabel
        label={t(messages.rating)}
        value={draft.rating}
        onValueChange={(rating) => change({ rating })}
        emptyLabel={t(messages.noRating)}
      />
    </div>
  );
}
