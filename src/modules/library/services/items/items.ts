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
  ChangeItemProps,
  ChangeItemResult,
  ClearLibraryProps,
  ItemsResult,
  RemoveItemProps,
  AddSampleItemsProps,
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

let longWork: Promise<unknown> = Promise.resolve();

/** For work made of many writes: what waits for `afterAllSaved` runs only after the last of them. */
export const asWhole = <T>(work: () => Promise<T>): Promise<T> => {
  const result = work();
  longWork = Promise.allSettled([longWork, result]);
  return result;
};

/** Runs what closes the app: after every write, and never in the middle of an import. */
export const afterAllSaved = async <T>(last: () => Promise<T>): Promise<T> => {
  let ended: Promise<unknown>;
  do {
    ended = longWork;
    await ended;
  } while (ended !== longWork);
  return inOrder(last);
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

/** Reads, changes and stores an item as a single step, so no other change gets lost in between. */
export async function changeItem({
  id,
  change,
  upsertItem,
}: ChangeItemProps): Promise<ChangeItemResult> {
  return inOrder(async () => {
    const stored = await getItem(id);
    if ("error" in stored) return { ok: false, error: stored.error };

    const result = await updateItem(normalizeItem(change(stored.payload)));
    if ("error" in result) return { ok: false, error: result.error };

    upsertItem(result.payload);
    return { ok: true, item: result.payload, previous: stored.payload };
  });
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
  return inOrder(async () => {
    const result = await getItems();
    if ("error" in result) return { ok: false, error: result.error };

    setItems(result.payload);
    return { ok: true };
  });
}

/** Backs up the database, then deletes every item and the watch history. */
export const clearLibrary = ({
  setItems,
  setMonthMinutes,
}: ClearLibraryProps): Promise<ItemsResult> =>
  asWhole(async () => {
    const backup = await inOrder(createBackup);
    if ("error" in backup) return { ok: false, error: backup.error };

    const result = await inOrder(clearItems);
    if ("error" in result) return { ok: false, error: result.error };
    setItems([]);

    const history = await clearProgress();
    if ("error" in history) return { ok: false, error: history.error };
    setMonthMinutes(0);
    return { ok: true };
  });

/** Leaves out the samples the person already has, from an account connected before this. */
export const addSampleItems = ({
  current = [],
  setItems,
}: AddSampleItemsProps): Promise<ItemsResult> =>
  asWhole(async () => {
    const known = new Set(current.map(({ title }) => title.toLowerCase()));
    const samples = itemsSeed.filter(
      ({ title }) => !known.has(title.toLowerCase()),
    );
    for (const item of samples) {
      const result = await inOrder(() => createItem(item));
      if ("error" in result) {
        await reloadItems({ setItems });
        return { ok: false, error: result.error };
      }
    }
    return reloadItems({ setItems });
  });
