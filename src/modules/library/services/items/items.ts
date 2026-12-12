import { createBackup } from "@/core/controllers/backup";
import {
  clearItems,
  createItem,
  deleteItem,
  getItem,
  getItems,
  updateItem,
} from "@/core/controllers/items";
import { clearProgress } from "@/core/controllers/progress";
import { itemsSeed } from "@/core/models/items";
import { normalizeItem } from "@/modules/library/rules";

import type {
  ClearLibraryProps,
  ItemsResult,
  RemoveItemProps,
  ReplaceItemsProps,
  SaveItemProps,
  SaveItemResult,
} from "./items.types";

let lastWrite: Promise<unknown> = Promise.resolve();

export const inOrder = <T>(write: () => Promise<T>): Promise<T> => {
  const result = lastWrite.then(write);
  lastWrite = result.catch(() => {});
  return result;
};

export async function addItem({
  item,
  upsertItem,
}: SaveItemProps): Promise<SaveItemResult> {
  const result = await inOrder(() => createItem(normalizeItem(item)));
  if ("error" in result) return { ok: false, error: result.error };

  upsertItem(result.payload);
  return { ok: true, item: result.payload };
}

/** Shows the change at once and saves in the background, in order. If it fails, goes back to what is stored. */
export async function changeItem({
  item,
  upsertItem,
}: SaveItemProps): Promise<SaveItemResult> {
  const next = normalizeItem(item);
  upsertItem(next);

  const result = await inOrder(() => updateItem(next));
  if (!("error" in result)) return { ok: true, item: result.payload };

  const stored = next.id ? await getItem(next.id) : null;
  if (stored && !("error" in stored)) upsertItem(stored.payload);
  return { ok: false, error: result.error };
}

export async function deleteLibraryItem({
  id,
  removeItem,
}: RemoveItemProps): Promise<ItemsResult> {
  const result = await inOrder(() => deleteItem(id));
  if ("error" in result) return { ok: false, error: result.error };

  removeItem(id);
  return { ok: true };
}

export async function reloadItems({
  setItems,
}: ReplaceItemsProps): Promise<ItemsResult> {
  const result = await getItems();
  if ("error" in result) return { ok: false, error: result.error };

  setItems(result.payload);
  return { ok: true };
}

/** Backs up the database, then deletes every item and the watch history. */
export async function clearLibrary({
  setItems,
  setMonthMinutes,
}: ClearLibraryProps): Promise<ItemsResult> {
  const backup = await inOrder(createBackup);
  if ("error" in backup) return { ok: false, error: backup.error };

  const result = await inOrder(clearItems);
  if ("error" in result) return { ok: false, error: result.error };
  setItems([]);

  const history = await clearProgress();
  if ("error" in history) return { ok: false, error: history.error };
  setMonthMinutes(0);
  return { ok: true };
}

export async function addSampleItems({
  setItems,
}: ReplaceItemsProps): Promise<ItemsResult> {
  for (const item of itemsSeed) {
    const result = await inOrder(() => createItem(item));
    if ("error" in result) return { ok: false, error: result.error };
  }
  return reloadItems({ setItems });
}
