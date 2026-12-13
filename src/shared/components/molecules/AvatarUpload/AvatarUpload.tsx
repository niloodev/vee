import { Button } from "@/shared/components/atoms/Button";
import { Icon } from "@/shared/components/atoms/Icon";
import { CropButton } from "@/shared/components/molecules/CropButton";
import { ImageUpload } from "@/shared/components/molecules/ImageUpload";
import { useText } from "@/shared/i18n";
import { AVATAR_LIMITS, focusSibling } from "@/shared/utils";

import { messages } from "./AvatarUpload.messages";
import type { AvatarUploadProps } from "./AvatarUpload.types";

export function AvatarUpload({
  value,
  initials,
  onUpload,
  onRemove,
}: AvatarUploadProps) {
  const t = useText();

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
          label={t(messages.upload)}
          limits={AVATAR_LIMITS}
          onUpload={onUpload}
        />
        {value && (
          <>
            <CropButton
              label={t(messages.crop)}
              image={value}
              limits={AVATAR_LIMITS}
              onCrop={onUpload}
            />
            <Button
              variant="ghost"
              size="sm"
              icon={<Icon name="x" size={14} />}
              aria-label={t(messages.removeIcon)}
              onClick={(event) => {
                focusSibling(event);
                onRemove();
              }}
            >
              {t(messages.remove)}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
