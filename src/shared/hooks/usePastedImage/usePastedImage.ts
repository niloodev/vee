"use client";

import { useEffect, useState } from "react";
import type { ClipboardEvent } from "react";

const isTextField = (target: EventTarget) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

/** Takes an image pasted with Ctrl+V and keeps it as an object URL until it is closed. */
export function usePastedImage() {
  const [source, setSource] = useState<string | null>(null);
  const [isMissing, setIsMissing] = useState(false);

  useEffect(() => {
    if (!source) return;
    return () => URL.revokeObjectURL(source);
  }, [source]);

  const handlePaste = (event: ClipboardEvent) => {
    event.stopPropagation();
    const image = [...event.clipboardData.files].find((file) =>
      file.type.startsWith("image/"),
    );
    if (image) {
      event.preventDefault();
      setIsMissing(false);
      setSource(URL.createObjectURL(image));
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
    close: () => setSource(null),
  };
}
