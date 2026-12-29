import type { IItem } from "@/core/models/items";

export interface UseItemMenusProps {
  onLaunch: (item: IItem) => void;
  onShortcuts: (item: IItem) => void;
}

export interface LeavingItem {
  id: number;
  around: number[];
}
