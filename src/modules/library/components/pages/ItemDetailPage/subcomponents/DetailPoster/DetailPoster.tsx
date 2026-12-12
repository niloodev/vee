import { initialsOf } from "@/modules/library/library.utils";
import { CoverButton } from "@/modules/library/components/organisms";
import { IconButton } from "@/shared/components/atoms";
import { ImageUpload } from "@/shared/components/molecules";
import { COVER_LIMITS } from "@/shared/utils";

import type { DetailPosterProps } from "./DetailPoster.types";

export function DetailPoster({ item, color, onPatch }: DetailPosterProps) {
  return (
    <div>
      <div
        className="grid aspect-[2/3] place-items-center overflow-hidden rounded-md border border-border-default"
        style={{
          background: `radial-gradient(120% 120% at 30% 20%, color-mix(in srgb, ${color} 34%, var(--surface-raised)), var(--surface-well))`,
        }}
      >
        {item.cover ? (
          <img
            src={item.cover}
            alt={`Cover of ${item.title}`}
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
          label={item.cover ? "Change cover" : "Upload cover"}
          limits={COVER_LIMITS}
          onUpload={(cover) => onPatch({ cover })}
        />
        <CoverButton item={item} onPick={(cover) => onPatch({ cover })} />
        {item.cover && (
          <IconButton
            icon="x"
            label="Remove cover"
            onClick={() => onPatch({ cover: "" })}
          />
        )}
      </div>
    </div>
  );
}
