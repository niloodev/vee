import { useRef } from "react";

import { useText } from "@/shared/i18n";
import { contrast } from "@/shared/utils";

import { CARD_COLOR, MIN_CONTRAST } from "./ColorField.constants";
import { messages } from "./ColorField.messages";
import type { ColorFieldProps } from "./ColorField.types";

export function useColorField({
  label,
  value,
  fallback,
  presets,
  isForText = false,
  onValueChange,
}: Pick<
  ColorFieldProps,
  "label" | "value" | "fallback" | "presets" | "isForText" | "onValueChange"
>) {
  const t = useText();
  const inputRef = useRef<HTMLInputElement>(null);
  const current = value || fallback || "";
  return {
    inputRef,
    swatches: presets.map((preset) => ({
      value: preset.value,
      label: t(preset.label),
    })),
    resetLabel: fallback
      ? messages.defaultLabel(label)
      : messages.clearLabel(label),
    resetHint: fallback ? messages.useDefault : messages.clearColor,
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
