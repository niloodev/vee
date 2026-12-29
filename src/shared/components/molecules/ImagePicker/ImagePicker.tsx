"use client";

import { ImageCropper } from "@niloodev/frog-ui";

import { MenuArea } from "@/shared/components/molecules/MenuArea";
import { frogMessages, useText } from "@/shared/i18n";
import {
  IMAGE_TYPES,
  imageMessages,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_SIZE_LABEL,
} from "@/shared/utils";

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
  actions,
  menuItems,
}: ImagePickerProps) {
  const t = useText();
  const {
    menu,
    menuOf,
    inputRef,
    controlRef,
    fieldRef,
    error,
    fieldKey,
    take,
    handlePaste,
  } = useImagePicker({
    label,
    image,
    limits,
    onChange,
    menuItems,
  });

  return (
    <div ref={fieldRef} onPaste={handlePaste}>
      <MenuArea {...menu} menuOf={menuOf}>
        <ImageCropper
          ref={inputRef}
          controlRef={controlRef}
          key={fieldKey}
          label={label}
          hint={hint}
          error={error ? t(error) : undefined}
          src={image || undefined}
          aspect={aspect}
          shape={shape}
          size={isCompact ? "sm" : "md"}
          actions={actions}
          outputWidth={limits.maxWidth}
          outputType="image/png"
          accept={IMAGE_TYPES.join(",")}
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
            unreachable: t(messages.unreachable),
            release: t(messages.release),
          }}
        />
      </MenuArea>
    </div>
  );
}
