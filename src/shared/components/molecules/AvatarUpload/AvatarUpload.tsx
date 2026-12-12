import { Button } from "@/shared/components/atoms/Button";
import { Icon } from "@/shared/components/atoms/Icon";
import { ImageUpload } from "@/shared/components/molecules/ImageUpload";
import { AVATAR_LIMITS } from "@/shared/utils";

import type { AvatarUploadProps } from "./AvatarUpload.types";

export function AvatarUpload({
  value,
  initials,
  onUpload,
  onRemove,
}: AvatarUploadProps) {
  return (
    <div className="flex items-center gap-4">
      <span className="grid h-[60px] w-[60px] shrink-0 place-items-center overflow-hidden rounded-md border border-border-strong bg-surface-well font-pixel text-[19px] text-accent">
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          initials
        )}
      </span>

      <div className="flex flex-wrap items-center gap-2">
        <ImageUpload
          label="Upload icon"
          limits={AVATAR_LIMITS}
          onUpload={onUpload}
        />
        {value && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon name="x" size={14} />}
            onClick={onRemove}
          >
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}
