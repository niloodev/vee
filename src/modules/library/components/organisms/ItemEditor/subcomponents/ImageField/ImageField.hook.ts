"use client";

import { usePastedImage } from "@/shared/hooks";

export function useImageField() {
  const { source, isMissing, handlePaste, close } = usePastedImage();

  return { pasted: source, isMissing, handlePaste, closePasted: close };
}
