"use client";

import { Button, Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./ImageUpload.messages";
import { useImageUpload } from "./ImageUpload.hook";
import type { ImageUploadProps } from "./ImageUpload.types";

export function ImageUpload({
  label,
  text = label,
  limits,
  onUpload,
}: ImageUploadProps) {
  const t = useText();
  const { inputRef, failed, openPicker, handleChange } = useImageUpload({
    limits,
    onUpload,
  });

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon={<Icon name="upload" size={14} />}
        aria-label={label}
        onClick={openPicker}
      >
        {text}
      </Button>
      <input
        ref={inputRef}
        type="file"
        aria-label={label}
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif"
        onChange={handleChange}
        className="hidden"
      />
      {failed && (
        <span role="alert" className="text-[11px] text-red">
          {t(messages.notRead)}
        </span>
      )}
    </>
  );
}
