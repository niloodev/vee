"use client";

import { Button } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { ImageCropper } from "@/shared/components/molecules/ImageCropper";

import { useImageUpload } from "./ImageUpload.hook";
import type { ImageUploadProps } from "./ImageUpload.types";

export function ImageUpload({
  label,
  text = label,
  limits,
  onUpload,
}: ImageUploadProps) {
  const { inputRef, source, openPicker, handleChange, closeCropper } =
    useImageUpload();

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
      {source && (
        <ImageCropper
          source={source}
          limits={limits}
          onCrop={onUpload}
          onClose={closeCropper}
        />
      )}
    </>
  );
}
