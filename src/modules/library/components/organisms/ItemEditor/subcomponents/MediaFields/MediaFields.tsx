import { NumberInput, Select } from "@niloodev/frog-ui";

import type { IMediaItem } from "@/core/models/items";
import { MEDIA_STATUSES, MEDIA_TYPES } from "@/core/models/items";
import { TYPE_LABELS } from "@/modules/library/library.messages";
import { toOptions } from "@/modules/library/library.utils";
import { STATUS_LABELS } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";

import { COUNT_LIMITS } from "./MediaFields.constants";
import { toCount } from "./MediaFields.utils";
import { messages } from "./MediaFields.messages";
import type { MediaFieldsProps } from "../../ItemEditor.types";

export function MediaFields({ draft, change }: MediaFieldsProps) {
  const t = useText();
  const isFilm = draft.type === "Film";
  const isVideos = draft.type === "Video series";
  const finished = isVideos
    ? messages.finishedVideos
    : messages.finishedEpisodes;
  const total = isVideos ? messages.totalVideos : messages.totalEpisodes;

  return (
    <div className="grid grid-cols-2 gap-4">
      <Select
        label={t(messages.type)}
        options={toOptions(MEDIA_TYPES, TYPE_LABELS, t)}
        value={draft.type}
        onChange={(event) =>
          change({ type: event.target.value as IMediaItem["type"] })
        }
      />
      <Select
        label={t(messages.status)}
        options={toOptions(MEDIA_STATUSES, STATUS_LABELS, t)}
        value={draft.status}
        onChange={(event) =>
          change({ status: event.target.value as IMediaItem["status"] })
        }
      />
      <NumberInput
        label={t(isFilm ? messages.minutesWatched : finished)}
        value={draft.value}
        {...COUNT_LIMITS}
        increaseLabel={t(frogMessages.increase)}
        decreaseLabel={t(frogMessages.decrease)}
        onValueChange={(value) => change({ value: toCount(value) })}
      />
      <NumberInput
        label={t(isFilm ? messages.runtime : total)}
        hint={isFilm ? undefined : t(messages.ongoing)}
        value={draft.total}
        {...COUNT_LIMITS}
        increaseLabel={t(frogMessages.increase)}
        decreaseLabel={t(frogMessages.decrease)}
        onValueChange={(total) => change({ total: toCount(total) })}
      />
      {!isFilm && (
        <>
          <NumberInput
            label={t(messages.minute)}
            value={draft.epMinute}
            {...COUNT_LIMITS}
            increaseLabel={t(frogMessages.increase)}
            decreaseLabel={t(frogMessages.decrease)}
            onValueChange={(epMinute) =>
              change({ epMinute: toCount(epMinute) })
            }
          />
          <NumberInput
            label={t(messages.length)}
            value={draft.epDuration}
            {...COUNT_LIMITS}
            increaseLabel={t(frogMessages.increase)}
            decreaseLabel={t(frogMessages.decrease)}
            onValueChange={(epDuration) =>
              change({ epDuration: toCount(epDuration) })
            }
          />
        </>
      )}
    </div>
  );
}
