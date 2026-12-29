import type { IGameItem } from "@/core/models/items";
import type { Message } from "@/shared/i18n";

export interface LaunchPrompt {
  /** Left out when a shortcut asked for a game that is gone. */
  game?: IGameItem;
  command?: string;
  error?: Message;
}
