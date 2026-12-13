import type { IItem } from "@/core/models/items";

export interface DetailPosterProps {
  item: IItem;
  onPatch: (change: Partial<IItem>) => void;
}
