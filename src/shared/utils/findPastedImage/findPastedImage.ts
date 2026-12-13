import type { ClipboardEvent } from "react";

const isTextField = (target: EventTarget) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

/** What a paste brought: an image file, or text going into a field, which is not a missing image. */
export const findPastedImage = (event: ClipboardEvent) => ({
  image:
    [...event.clipboardData.files].find((file) =>
      file.type.startsWith("image/"),
    ) ?? null,
  isTypingText:
    event.clipboardData.getData("text") !== "" && isTextField(event.target),
});
