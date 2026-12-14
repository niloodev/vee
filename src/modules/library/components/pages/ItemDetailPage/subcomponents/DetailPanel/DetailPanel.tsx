import { Card, Rating, Select } from "@niloodev/frog-ui";

import { GAME_STATUSES, MEDIA_STATUSES } from "@/core/models/items";
import { toOptions } from "@/modules/library/library.utils";
import { STATUS_LABELS } from "@/shared/components/atoms";
import { GenreInput } from "@/modules/library/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";

import { messages } from "./DetailPanel.messages";
import { DetailFacts } from "../DetailFacts";
import type { DetailPanelProps } from "./DetailPanel.types";

export function DetailPanel({ item, onPatch, onStatus }: DetailPanelProps) {
  const t = useText();
  const statuses = item.domain === "media" ? MEDIA_STATUSES : GAME_STATUSES;

  return (
    <Card role="region" aria-label={t(messages.details)}>
      <div className="flex flex-col gap-5">
        {item.domain === "games" && <DetailFacts game={item} />}

        <div className="grid grid-cols-2 items-start gap-5">
          <Select
            label={t(messages.status)}
            options={toOptions(statuses, STATUS_LABELS, t)}
            value={item.status}
            onChange={(event) => onStatus(event.target.value)}
          />
          <Rating
            showLabel
            label={t(messages.rating)}
            value={item.rating}
            onValueChange={(rating) => onPatch({ rating })}
            size="md"
            clearable
            scoreLabel={(score, max) => t(frogMessages.score(score, max))}
          />
        </div>

        <GenreInput
          label={t(messages.genres)}
          value={item.genres}
          onValueChange={(genres) => onPatch({ genres })}
          placeholder={t(messages.genresHint)}
        />
      </div>
    </Card>
  );
}
