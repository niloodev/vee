import type { IGameItem } from "@/core/models/items";

export interface LaunchPanelProps {
  game: IGameItem;
  /** Whether a connected service keeps the status of the game. */
  isFollowed: boolean;
  onLaunch: () => void;
  onShortcuts: () => void;
}
