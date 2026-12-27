import type { IItem } from "@/core/models/items";
import type { Message } from "@/shared/i18n";

export type SaveItemResult =
  { ok: true; item: IItem } | { ok: false; error: Message };

export type ItemsResult = { ok: true } | { ok: false; error: Message };

export interface SaveItemProps {
  item: IItem;
  upsertItem: (item: IItem) => void;
}

export interface RemoveItemProps {
  id: number;
  removeItem: (id: number) => void;
}

export interface ReplaceItemsProps {
  setItems: (items: IItem[]) => void;
}

export interface AddSampleItemsProps extends ReplaceItemsProps {
  current?: IItem[];
}

export interface ClearLibraryProps extends ReplaceItemsProps {
  setMonthMinutes: (minutes: number) => void;
}

export interface ChangeItemProps {
  id: number;
  change: (current: IItem) => IItem;
  upsertItem: (item: IItem) => void;
}

export type ChangeItemResult =
  { ok: true; item: IItem; previous: IItem } | { ok: false; error: Message };
