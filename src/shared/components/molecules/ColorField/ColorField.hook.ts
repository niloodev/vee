import { useRef } from "react";

import { contrast } from "@/shared/utils";

import { CARD_COLOR, MIN_CONTRAST } from "./ColorField.constants";
import type { ColorFieldProps } from "./ColorField.types";

export function useColorField({
  value,
  fallback,
  isForText = false,
  onValueChange,
}: Pick<
  ColorFieldProps,
  "value" | "fallback" | "isForText" | "onValueChange"
>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const current = value || fallback || "";
  return {
    inputRef,
    reset: () => {
      inputRef.current?.focus();
      onValueChange("");
    },
    isHardToRead:
      isForText &&
      current !== "" &&
      contrast(current, CARD_COLOR) < MIN_CONTRAST,
  };
}
