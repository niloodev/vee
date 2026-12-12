import type { IMediaItem } from "@/core/models/items";
import { MEDIA_STATUSES, MEDIA_TYPES } from "@/core/models/items";
import { toOptions } from "@/modules/library/library.utils";
import { NumberInput, Select } from "@/shared/components/atoms";

import type { MediaFieldsProps } from "../../ItemEditor.types";

export function MediaFields({ draft, change }: MediaFieldsProps) {
  const isFilm = draft.type === "Film";
  const unit = draft.type === "Video series" ? "videos" : "episodes";

  return (
    <div className="grid grid-cols-2 gap-4">
      <Select
        label="Type"
        options={toOptions(MEDIA_TYPES)}
        value={draft.type}
        onChange={(event) =>
          change({ type: event.target.value as IMediaItem["type"] })
        }
      />
      <Select
        label="Status"
        options={toOptions(MEDIA_STATUSES)}
        value={draft.status}
        onChange={(event) =>
          change({ status: event.target.value as IMediaItem["status"] })
        }
      />
      <NumberInput
        label={isFilm ? "Minutes watched" : `Finished ${unit}`}
        value={draft.value}
        onChange={(value) => change({ value })}
      />
      <NumberInput
        label={isFilm ? "Runtime (min)" : `Total ${unit}`}
        hint={isFilm ? undefined : "0 = ongoing"}
        value={draft.total}
        onChange={(total) => change({ total })}
      />
      {!isFilm && (
        <>
          <NumberInput
            label="Minute in current one"
            value={draft.epMinute}
            onChange={(epMinute) => change({ epMinute })}
          />
          <NumberInput
            label="Length of each (min)"
            value={draft.epDuration}
            onChange={(epDuration) => change({ epDuration })}
          />
        </>
      )}
    </div>
  );
}
