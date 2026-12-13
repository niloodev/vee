"use client";

import { usePastedImage } from "@/shared/hooks";

import type { ImageFieldProps } from "./ImageField.types";

export function useImageField({ onChange }: Pick<ImageFieldProps, "onChange">) {
  const { source, isMissing, handlePaste, close, reset } = usePastedImage();

  return {
    pasted: source,
    isMissing,
    handlePaste,
    closePasted: close,
    apply: (image: string) => {
      reset();
      onChange(image);
    },
  };
}
