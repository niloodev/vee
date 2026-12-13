"use client";

import { useState } from "react";
import type { ClipboardEvent } from "react";

import { useObjectUrl } from "@/shared/hooks/useObjectUrl";

const isTextField = (target: EventTarget) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

/** Takes an image pasted with Ctrl+V and keeps it as an object URL until it is closed. */
export function usePastedImage() {
  const { source, open, close } = useObjectUrl();
  const [isMissing, setIsMissing] = useState(false);

  const handlePaste = (event: ClipboardEvent) => {
    event.stopPropagation();
    const image = [...event.clipboardData.files].find((file) =>
      file.type.startsWith("image/"),
    );
    if (image) {
      event.preventDefault();
      setIsMissing(false);
      open(image);
      return;
    }
    const hasText = event.clipboardData.getData("text") !== "";
    setIsMissing(!(hasText && isTextField(event.target)));
  };

  return {
    source,
    /** The last paste had no image. */
    isMissing,
    handlePaste,
    close,
    /** Forgets that the last paste had no image. */
    reset: () => setIsMissing(false),
  };
}
