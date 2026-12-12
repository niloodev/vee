import { getDatabase } from "@/core/services/database";

import { IItem, IItemModels, ItemRow } from "./items.types";
import { ITEM_COLUMNS, toItem, toRowValues } from "./items.utils";

const SELECT_COLUMNS = `id, ${ITEM_COLUMNS.join(", ")}`;

const getItems: IItemModels["getItems"] = async () => {
  const database = await getDatabase();
  const rows = await database.select<ItemRow[]>(
    `SELECT ${SELECT_COLUMNS} FROM items ORDER BY id DESC`,
  );
  return rows.map(toItem);
};

const getItem: IItemModels["getItem"] = async (id) => {
  const database = await getDatabase();
  const rows = await database.select<ItemRow[]>(
    `SELECT ${SELECT_COLUMNS} FROM items WHERE id = $1`,
    [id],
  );
  return rows.length > 0 ? toItem(rows[0]) : null;
};

const createItem: IItemModels["createItem"] = async (item) => {
  const database = await getDatabase();
  const now = new Date().toISOString();
  const created: IItem = {
    ...item,
    uid: item.uid ?? crypto.randomUUID(),
    createdAt: item.createdAt ?? now,
    updatedAt: now,
  };
  const placeholders = ITEM_COLUMNS.map((_, index) => `$${index + 1}`).join(
    ", ",
  );
  const result = await database.execute(
    `INSERT INTO items (${ITEM_COLUMNS.join(", ")}) VALUES (${placeholders})`,
    toRowValues(created),
  );
  return { ...created, id: result.lastInsertId };
};

const updateItem: IItemModels["updateItem"] = async (item) => {
  if (item.id == null || !item.uid)
    throw new Error("Item id and uid are required");
  const database = await getDatabase();
  const updated: IItem = { ...item, updatedAt: new Date().toISOString() };
  const assignments = ITEM_COLUMNS.map(
    (column, index) => `${column} = $${index + 1}`,
  ).join(", ");
  const result = await database.execute(
    `UPDATE items SET ${assignments} WHERE id = $${ITEM_COLUMNS.length + 1}`,
    [...toRowValues(updated), item.id],
  );
  if (result.rowsAffected === 0) throw new Error("Item does not exist");
  return updated;
};

const deleteItem: IItemModels["deleteItem"] = async (id) => {
  const database = await getDatabase();
  await database.execute("DELETE FROM items WHERE id = $1", [id]);
};

const clearItems: IItemModels["clearItems"] = async () => {
  const database = await getDatabase();
  await database.execute("DELETE FROM items");
};

export const itemModels: IItemModels = {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  clearItems,
};

export { getItems, getItem, createItem, updateItem, deleteItem, clearItems };
