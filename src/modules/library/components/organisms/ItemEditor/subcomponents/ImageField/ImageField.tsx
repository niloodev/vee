import { Button, Icon } from "@/shared/components/atoms";
import { ImageUpload } from "@/shared/components/molecules";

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
  return (
    <div role="group" aria-label={label} className="flex items-center gap-4">
      <span
        className={`grid flex-none place-items-center overflow-hidden rounded-md border border-border-strong bg-surface-well text-text-faint ${SHAPES[shape]}`}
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
          label={`Upload ${label.toLowerCase()}`}
          limits={limits}
          onUpload={onChange}
        />
        {children}
        {image && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon name="x" size={14} />}
            aria-label={`Remove ${label.toLowerCase()}`}
            onClick={() => onChange("")}
          >
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}
