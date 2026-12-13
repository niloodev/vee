import { Button, Rating, Select, Text } from "@niloodev/frog-ui";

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
        <div className="flex flex-col gap-2">
          <Text as="span" size="sm" color="dim" aria-hidden>
            {t(messages.rating)}
          </Text>
          <div className="flex items-center gap-2">
            <Rating
              label={t(messages.rating)}
              size="md"
              scoreLabel={(score, max) => t(frogMessages.score(score, max))}
              value={item.rating}
              onValueChange={(rating) => onPatch({ rating })}
            />

            <Button
              disabled={item.rating === 0}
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
