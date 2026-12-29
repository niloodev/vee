import type { IGameItem } from "@/core/models/items";

export interface ShortcutDialogProps {
  game: IGameItem;
  onClose: () => void;
}
