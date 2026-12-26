import type { IMediaItem } from "@/core/models/items";
import type {
  ChangeItemResult,
  SaveItemProps,
} from "@/modules/library/services/items/items.types";

export interface LoadProgressProps {
  setMonthMinutes: (minutes: number) => void;
}

export interface TrackProgressProps
  extends Pick<SaveItemProps, "upsertItem">, LoadProgressProps {
  id: number;
  step: (current: IMediaItem) => IMediaItem;
  /** Turns the minutes of the step into the ones to record. All of them by default. */
  countMinutes?: (minutes: number) => number;
}

export type TrackProgressResult = ChangeItemResult;
