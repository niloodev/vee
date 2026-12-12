import { GAME_STATUSES, MEDIA_STATUSES } from "@/core/models/items";
import { toOptions } from "@/modules/library/library.utils";
import { ProgressBar, Rating, Select } from "@/shared/components/atoms";
import { TagInput } from "@/shared/components/molecules";

import { DetailFacts } from "../DetailFacts";
import type { DetailPanelProps } from "./DetailPanel.types";

export function DetailPanel({ item, onPatch, onStatus }: DetailPanelProps) {
  const statuses = item.domain === "media" ? MEDIA_STATUSES : GAME_STATUSES;

  return (
    <section
      aria-label="Details"
      className="flex flex-col gap-5 rounded-md border border-border-default bg-surface-card p-[22px]"
    >
      {item.domain === "media" && item.total > 0 && (
        <ProgressBar
          label="Progress"
          value={item.value}
          total={item.total}
          unit={item.unit}
        />
      )}
      {item.domain === "games" && <DetailFacts game={item} />}

      <div className="grid grid-cols-2 items-start gap-5">
        <Select
          label="Status"
          options={toOptions(statuses)}
          value={item.status}
          onChange={(event) => onStatus(event.target.value)}
        />
        <div role="group" aria-label="Your rating">
          <span className="text-[11px] uppercase tracking-[0.14em] text-text-dim">
            Your rating
          </span>
          <div className="pt-2.5">
            <Rating
              value={item.rating}
              size={22}
              onChange={(rating) =>
                onPatch({ rating: rating === item.rating ? 0 : rating })
              }
            />
          </div>
        </div>
      </div>

      <TagInput
        label="Genres"
        tags={item.genres}
        onChange={(genres) => onPatch({ genres })}
        placeholder="add a genre, Enter to confirm"
      />
    </section>
  );
}
