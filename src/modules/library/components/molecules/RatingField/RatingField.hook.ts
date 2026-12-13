import type { MouseEvent } from "react";

import { focusFirstInput } from "@/shared/utils";

import type { RatingFieldProps } from "./RatingField.types";

export function useRatingField({
  onValueChange,
}: Pick<RatingFieldProps, "onValueChange">) {
  return {
    clear: (event: MouseEvent<HTMLElement>) => {
      focusFirstInput(event);
      onValueChange(0);
    },
  };
}
