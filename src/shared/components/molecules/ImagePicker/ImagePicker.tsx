"use client";

import { ImageCropper } from "@niloodev/frog-ui";

import { frogMessages, useText } from "@/shared/i18n";
import {
  imageMessages,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_SIZE_LABEL,
} from "@/shared/utils";

import { IMAGE_TYPES } from "./ImagePicker.constants";
import { useImagePicker } from "./ImagePicker.hook";
import { messages } from "./ImagePicker.messages";
import type { ImagePickerProps } from "./ImagePicker.types";

/** The ImageCropper of frog-ui, keeping the image as Vee stores it and taking a pasted one. */
export function ImagePicker({
  label,
  hint,
  image,
  onChange,
  limits,
  aspect,
  shape = "square",
  isCompact = false,
  children,
}: ImagePickerProps) {
  const t = useText();
  const { error, fieldKey, take, handlePaste } = useImagePicker({
    image,
    limits,
    onChange,
  });

  return (
    <div
      onPaste={handlePaste}
      className={`flex flex-col gap-2 ${isCompact ? "max-w-56" : ""}`}
    >
      <ImageCropper
        key={fieldKey}
        label={label}
        hint={hint}
        error={error ? t(error) : undefined}
        src={image || undefined}
        aspect={aspect}
        shape={shape}
        outputWidth={limits.maxWidth}
        outputType="image/png"
        accept={IMAGE_TYPES}
        maxSize={MAX_IMAGE_BYTES}
        prompt={t(messages.prompt)}
        details={t(messages.details)}
        onFileChange={take}
        labels={{
          stage: t(messages.stage),
          zoom: t(messages.zoom),
          turn: t(messages.turn),
          done: t(messages.done),
          cancel: t(frogMessages.cancel),
          adjust: t(messages.adjust),
          change: t(messages.change),
          remove: t(messages.remove),
          result: t(messages.result),
          wrongType: t(messages.wrongType),
          tooLarge: t(messages.tooLarge(MAX_IMAGE_SIZE_LABEL)),
          broken: t(imageMessages.broken),
        }}
      />
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
