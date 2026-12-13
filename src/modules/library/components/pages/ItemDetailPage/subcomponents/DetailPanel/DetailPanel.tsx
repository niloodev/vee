import { GAME_STATUSES, MEDIA_STATUSES } from "@/core/models/items";
import { toOptions } from "@/modules/library/library.utils";
import { Rating, Select, STATUS_LABELS } from "@/shared/components/atoms";
import { TagInput } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./DetailPanel.messages";
import { DetailFacts } from "../DetailFacts";
import type { DetailPanelProps } from "./DetailPanel.types";

export function DetailPanel({ item, onPatch, onStatus }: DetailPanelProps) {
  const t = useText();
  const statuses = item.domain === "media" ? MEDIA_STATUSES : GAME_STATUSES;

  return (
    <section
      aria-label={t(messages.details)}
      className="flex flex-col gap-5 rounded-md border border-border-default bg-surface-card p-[22px]"
    >
      {item.domain === "games" && <DetailFacts game={item} />}

      <div className="grid grid-cols-2 items-start gap-5">
        <Select
          label={t(messages.status)}
          options={toOptions(statuses, STATUS_LABELS, t)}
          value={item.status}
          onChange={(event) => onStatus(event.target.value)}
        />
        <div role="group" aria-label={t(messages.rating)}>
          <span className="text-[11px] uppercase tracking-[0.14em] text-text-dim">
            {t(messages.rating)}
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
        label={t(messages.genres)}
        tags={item.genres}
        onChange={(genres) => onPatch({ genres })}
        placeholder={t(messages.genresHint)}
      />
    </section>
  );
}
