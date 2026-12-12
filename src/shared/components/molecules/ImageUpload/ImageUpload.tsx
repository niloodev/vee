"use client";

import { Button, Icon } from "@/shared/components/atoms";

import { useImageUpload } from "./ImageUpload.hook";
import type { ImageUploadProps } from "./ImageUpload.types";

export function ImageUpload({ label, limits, onUpload }: ImageUploadProps) {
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
        onClick={openPicker}
      >
        {label}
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
          Could not read this image
        </span>
      )}
    </>
  );
}
