"use client";

import { useRef, useState } from "react";
import type { ClipboardEvent } from "react";

import type { Message } from "@/shared/i18n";
import {
  findPastedImage,
  imageMessages,
  MAX_IMAGE_BYTES,
  readImage,
} from "@/shared/utils";

import { messages } from "./ImagePicker.messages";
import type { ImagePickerProps } from "./ImagePicker.types";

export function useImagePicker({
  image,
  limits,
  onChange,
}: Pick<ImagePickerProps, "image" | "limits" | "onChange">) {
  const [error, setError] = useState<Message | null>(null);
  const round = useRef(0);
  const [emitted, setEmitted] = useState(image);
  const [shown, setShown] = useState(image);
  const [fieldKey, setFieldKey] = useState(0);

  if (image !== shown) {
    setShown(image);
    if (image !== emitted) {
      setFieldKey((key) => key + 1);
      setError(null);
    }
  }

  const emit = (next: string) => {
    setEmitted(next);
    onChange(next);
  };

  const take = async (file: File | null) => {
    const current = ++round.current;
    setError(null);
    if (!file) {
      emit("");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError(imageMessages.tooLarge);
      return;
    }
    try {
      const read = await readImage(file, limits);
      if (current === round.current) emit(read);
    } catch {
      if (current === round.current) setError(imageMessages.broken);
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    const { image: pasted, isTypingText } = findPastedImage(event);
    if (pasted) {
      event.preventDefault();
      event.stopPropagation();
      void take(pasted);
      return;
    }
    if (!isTypingText) setError(messages.noImage);
  };

  return { error, fieldKey, take, handlePaste };
}
