import type { IMediaItem } from "@/core/models/items";
import type {
  SaveItemProps,
  SaveItemResult,
} from "@/modules/library/services/items/items.types";

export interface LoadProgressProps {
  setMonthMinutes: (minutes: number) => void;
}

export interface TrackProgressProps
  extends Pick<SaveItemProps, "upsertItem">, LoadProgressProps {
  id: number;
  step: (current: IMediaItem) => IMediaItem;
}

export type TrackProgressResult = SaveItemResult;
