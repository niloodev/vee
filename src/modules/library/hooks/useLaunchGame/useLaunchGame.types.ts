import type { IGameItem } from "@/core/models/items";

export interface LaunchPrompt {
  game: IGameItem;
  command?: string;
  error?: string;
}
