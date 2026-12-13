import { Button } from "@niloodev/frog-ui";

import { focusSibling } from "@/shared/utils";
import { Icon } from "@/shared/components/atoms";
import {
  CropButton,
  ImageCropper,
  ImageUpload,
} from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { useImageField } from "./ImageField.hook";
import { messages } from "./ImageField.messages";
import type { ImageFieldProps } from "./ImageField.types";

const SHAPES = { cover: "aspect-[2/3] w-[96px]", icon: "h-[48px] w-[48px]" };

export function ImageField({
  label,
  shape,
  image,
  limits,
  onChange,
  children,
}: ImageFieldProps) {
  const t = useText();
  const { pasted, isMissing, handlePaste, closePasted, apply } = useImageField({
    onChange,
  });

  return (
    <div
      role="group"
      aria-label={label}
      onPaste={handlePaste}
      className="flex items-start gap-4"
    >
      <span
        className={`grid flex-none place-items-center overflow-hidden rounded-md border border-border-strong bg-surface-well text-text-dim ${SHAPES[shape]}`}
      >
        {image ? (
          <img src={image} alt="" className="h-full w-full object-cover" />
        ) : (
          <Icon name="image" size={18} />
        )}
      </span>
      <div className="flex flex-col items-start gap-2">
        <span className="text-[11px] uppercase tracking-[0.14em] text-text-dim">
          {label}
        </span>
        <ImageUpload
          label={t(messages.upload(label.toLowerCase()))}
          text={t(messages.uploadShort)}
          limits={limits}
          onUpload={apply}
        />
        {children}
        {image && (
          <>
            <CropButton
              label={t(messages.crop(label.toLowerCase()))}
              image={image}
              limits={limits}
              onCrop={apply}
            />
            <Button
              variant="ghost"
              size="sm"
              icon={<Icon name="x" size={14} />}
              aria-label={t(messages.removeLabel(label.toLowerCase()))}
              onClick={(event) => {
                focusSibling(event);
                apply("");
              }}
            >
              {t(messages.remove)}
            </Button>
          </>
        )}
        {isMissing && (
          <span role="alert" className="text-[11px] text-red">
            {t(messages.noImage)}
          </span>
        )}
      </div>
      {pasted && (
        <ImageCropper
          key={pasted}
          source={pasted}
          limits={limits}
          onCrop={apply}
          onClose={closePasted}
        />
      )}
    </div>
  );
}
