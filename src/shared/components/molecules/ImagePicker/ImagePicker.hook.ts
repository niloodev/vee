"use client";

import { useState } from "react";
import type { ClipboardEvent } from "react";

import type { Message } from "@/shared/i18n";
import { readImage } from "@/shared/utils";

import { messages } from "./ImagePicker.messages";
import type { ImagePickerProps } from "./ImagePicker.types";

const isTextField = (target: EventTarget) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

export function useImagePicker({
  limits,
  onChange,
}: Pick<ImagePickerProps, "limits" | "onChange">) {
  const [error, setError] = useState<Message | null>(null);

  const take = async (file: File | null) => {
    setError(null);
    if (!file) {
      onChange("");
      return;
    }
    try {
      onChange(await readImage(file, limits));
    } catch {
      setError(messages.broken);
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    const image = [...event.clipboardData.files].find((file) =>
      file.type.startsWith("image/"),
    );
    if (image) {
      event.preventDefault();
      event.stopPropagation();
      void take(image);
      return;
    }
    const hasText = event.clipboardData.getData("text") !== "";
    if (!(hasText && isTextField(event.target))) setError(messages.noImage);
  };

  return { error, take, handlePaste };
}
