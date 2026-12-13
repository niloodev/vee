"use client";

import { Button } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { ImageCropper } from "@/shared/components/molecules/ImageCropper";
import { useText } from "@/shared/i18n";

import { useCropButton } from "./CropButton.hook";
import { messages } from "./CropButton.messages";
import type { CropButtonProps } from "./CropButton.types";

export function CropButton({ label, image, limits, onCrop }: CropButtonProps) {
  const t = useText();
  const { isOpen, open, close } = useCropButton();

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        icon={<Icon name="crop" size={14} />}
        aria-label={label}
        onClick={open}
      >
        {t(messages.crop)}
      </Button>
      {isOpen && (
        <ImageCropper
          source={image}
          limits={limits}
          onCrop={onCrop}
          onClose={close}
        />
      )}
    </>
  );
}
