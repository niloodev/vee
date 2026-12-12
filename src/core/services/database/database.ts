import { invoke } from "@tauri-apps/api/core";
import Database from "@tauri-apps/plugin-sql";

import { DATABASE_NAME } from "./database.constants";

let connection: Promise<Database> | null = null;

const connect = async () => {
  await invoke("prepare_database");
  return Database.load(DATABASE_NAME);
};

/** Opens the database once. A failed attempt is not kept, so the next call tries again. */
export const getDatabase = () => {
  connection ??= connect().catch((error) => {
    connection = null;
    throw error;
  });
  return connection;
};
