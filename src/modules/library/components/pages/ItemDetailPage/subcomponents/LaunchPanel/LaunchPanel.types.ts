import type { IGameItem } from "@/core/models/items";

export interface LaunchPanelProps {
  game: IGameItem;
  onLaunch: () => void;
}
