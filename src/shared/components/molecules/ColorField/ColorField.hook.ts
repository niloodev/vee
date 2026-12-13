import { contrast } from "@/shared/utils";

import { CARD_COLOR, MIN_CONTRAST } from "./ColorField.constants";
import type { ColorFieldProps } from "./ColorField.types";

export function useColorField({
  value,
  fallback,
  isForText = false,
}: Pick<ColorFieldProps, "value" | "fallback" | "isForText">) {
  const current = value || fallback || "";
  return {
    isHardToRead:
      isForText &&
      current !== "" &&
      contrast(current, CARD_COLOR) < MIN_CONTRAST,
  };
}
