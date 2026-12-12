import type { IMediaItem } from "@/core/models/items";

export interface ProgressPanelProps {
  item: IMediaItem;
  onStepEpisodes: (episodes: number) => void;
  onStepMinutes: (minutes: number) => void;
  onFinish: () => void;
}
