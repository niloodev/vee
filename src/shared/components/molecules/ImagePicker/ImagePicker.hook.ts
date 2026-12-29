"use client";

import type { ImageCropperControl } from "@niloodev/frog-ui";
import {
  createElement,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import type { ClipboardEvent } from "react";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";
import type { MenuContent } from "@/shared/types";
import {
  findPastedImage,
  imageMessages,
  MAX_IMAGE_BYTES,
  readImage,
} from "@/shared/utils";

import { messages } from "./ImagePicker.messages";
import type { ImagePickerProps } from "./ImagePicker.types";

export function useImagePicker({
  label,
  image,
  limits,
  onChange,
  menuItems = [],
}: Pick<
  ImagePickerProps,
  "label" | "image" | "limits" | "onChange" | "menuItems"
>) {
  const t = useText();
  const inputRef = useRef<HTMLInputElement>(null);
  const controlRef = useRef<ImageCropperControl>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const returnsFocus = useRef(false);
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

  /** With a picture the input is out of sight, so the first button of the bar stands for the field. */
  const focusTarget = () =>
    (image && fieldRef.current?.querySelector("button")) || inputRef.current;

  const returnFocus = useEffectEvent(() => {
    const isLost = document.activeElement === document.body;
    if (returnsFocus.current || (fieldKey > 0 && isLost))
      focusTarget()?.focus({ preventScroll: true });
    returnsFocus.current = false;
  });

  useEffect(() => returnFocus(), [fieldKey]);

  /** Cutting makes the field taller, and its buttons could end up out of sight. */
  useEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    let height = field.offsetHeight;
    const observer = new ResizeObserver(() => {
      const hasGrown = field.offsetHeight > height;
      height = field.offsetHeight;
      if (hasGrown && field.contains(document.activeElement))
        field.scrollIntoView({ block: "nearest" });
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, []);

  const clear = () => {
    round.current++;
    returnsFocus.current = true;
    setError(null);
    setFieldKey((key) => key + 1);
    emit("");
  };

  const menu: MenuContent = {
    label,
    items: [
      ...(image
        ? [
            {
              label: t(messages.adjustPicture),
              icon: createElement(Icon, { name: "crop", size: 15 }),
              onSelect: () => controlRef.current?.adjust(),
            },
          ]
        : []),
      {
        label: t(image ? messages.changePicture : messages.choosePicture),
        icon: createElement(Icon, { name: "image", size: 15 }),
        onSelect: () => inputRef.current?.click(),
      },
      ...(image
        ? [
            {
              label: t(messages.removePicture),
              icon: createElement(Icon, { name: "trash", size: 15 }),
              onSelect: clear,
            },
          ]
        : []),
      ...menuItems,
    ],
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

  const menuOf = (target: Element) => ({
    ...menu,
    opener: target.closest<HTMLElement>("button") ?? focusTarget(),
  });

  return {
    menu,
    menuOf,
    inputRef,
    controlRef,
    fieldRef,
    error,
    fieldKey,
    take,
    handlePaste,
  };
}
