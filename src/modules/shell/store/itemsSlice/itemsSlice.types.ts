import type { IItem } from "@/core/models/items";
import type { LoadStatus } from "@/shared/types";

export interface ItemsState {
  items: {
    status: LoadStatus;
    data: IItem[];
  };
  progress: {
    monthMinutes: number | null;
  };
}

export interface ItemsActions {
  setItems: (data: IItem[]) => void;
  setItemsStatus: (status: LoadStatus) => void;
  upsertItem: (item: IItem) => void;
  removeItem: (id: number) => void;
  setMonthMinutes: (minutes: number) => void;
}

export type ItemsSlice = ItemsState & ItemsActions;
