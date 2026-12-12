import type { IItem } from "@/core/models/items";

export interface DetailPosterProps {
  item: IItem;
  color: string;
  onPatch: (change: Partial<IItem>) => void;
}
