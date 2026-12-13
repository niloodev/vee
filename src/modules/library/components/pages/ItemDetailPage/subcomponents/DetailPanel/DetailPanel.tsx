import { Button, Rating, Select } from "@niloodev/frog-ui";

import { GAME_STATUSES, MEDIA_STATUSES } from "@/core/models/items";
import { toOptions } from "@/modules/library/library.utils";
import { Icon, STATUS_LABELS } from "@/shared/components/atoms";
import { GenreInput } from "@/modules/library/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { focusFirstInput } from "@/shared/utils";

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
          <div className="flex items-center gap-2 pt-2.5">
            <Rating
              label={t(messages.rating)}
              size="md"
              scoreLabel={(score, max) => t(frogMessages.score(score, max))}
              value={item.rating}
              onValueChange={(rating) => onPatch({ rating })}
            />
            {item.rating > 0 && (
              <Button
                variant="ghost"
                size="sm"
                icon={<Icon name="x" size={14} />}
                onClick={(event) => {
                  focusFirstInput(event);
                  onPatch({ rating: 0 });
                }}
              >
                {t(messages.clearRating)}
              </Button>
            )}
          </div>
        </div>
      </div>

      <GenreInput
        label={t(messages.genres)}
        value={item.genres}
        onValueChange={(genres) => onPatch({ genres })}
        placeholder={t(messages.genresHint)}
      />
    </section>
  );
}
