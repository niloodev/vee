import type { IItem } from "@/core/models/items";

export interface DetailPanelProps {
  item: IItem;
  onPatch: (change: Partial<IItem>) => void;
  onStatus: (status: string) => void;
}
