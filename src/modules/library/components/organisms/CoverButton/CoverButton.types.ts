import type { IItem } from "@/core/models/items";

export interface CoverButtonProps {
  item: IItem;
  onPick: (cover: string) => void;
}
