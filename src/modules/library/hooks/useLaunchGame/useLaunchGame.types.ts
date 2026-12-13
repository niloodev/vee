import type { IGameItem } from "@/core/models/items";
import type { Message } from "@/shared/i18n";

export interface LaunchPrompt {
  game: IGameItem;
  command?: string;
  error?: Message;
}
