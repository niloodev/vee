import { IconButton } from "@niloodev/frog-ui";

import { initialsOf } from "@/modules/library/library.utils";
import { CoverButton } from "@/modules/library/components/organisms";
import { Icon } from "@/shared/components/atoms";
import { ImageUpload } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";
import { COVER_LIMITS, focusSibling, itemBorder } from "@/shared/utils";

import { messages } from "./DetailPoster.messages";
import type { DetailPosterProps } from "./DetailPoster.types";

export function DetailPoster({ item, color, onPatch }: DetailPosterProps) {
  const t = useText();
  const border = itemBorder(item.domain === "games" ? item.color : undefined, {
    plain: "border-border-default",
    isStill: true,
  });

  return (
    <div>
      <div
        className={`grid aspect-[2/3] place-items-center overflow-hidden rounded-md border ${border.className}`}
        style={{
          ...border.style,
          background: `radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, ${color} 34%, var(--surface-raised)), var(--surface-well))`,
        }}
      >
        {item.cover ? (
          <img
            src={item.cover}
            alt={t(messages.alt(item.title))}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="font-pixel text-[80px] text-text-strong">
            {initialsOf(item.title)}
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <ImageUpload
          label={t(item.cover ? messages.change : messages.upload)}
          text={t(item.cover ? messages.changeShort : messages.uploadShort)}
          limits={COVER_LIMITS}
          onUpload={(cover) => onPatch({ cover })}
        />
        <CoverButton item={item} onPick={(cover) => onPatch({ cover })} />
        {item.cover && (
          <IconButton
            variant="outline"
            size="sm"
            icon={<Icon name="x" size={15} />}
            label={t(messages.remove)}
            onClick={(event) => {
              focusSibling(event);
              onPatch({ cover: "" });
            }}
          />
        )}
      </div>
    </div>
  );
}
