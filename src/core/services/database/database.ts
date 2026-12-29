import { invoke } from "@tauri-apps/api/core";
import Database from "@tauri-apps/plugin-sql";

import { DATABASE_NAME } from "./database.constants";

let connection: Promise<Database> | null = null;

const connect = async () => {
  await invoke("prepare_database");
  return Database.load(DATABASE_NAME);
};

const keep = (opening: Promise<Database>) => {
  const kept = opening.catch((error) => {
    if (connection === kept) connection = null;
    throw error;
  });
  connection = kept;
  return kept;
};

/** Opens the database once. A failed attempt is not kept, so the next call tries again. */
export const getDatabase = () => connection ?? keep(connect());

/**
 * Closes the database for a work that puts another in its place. When it works, the database stays closed and who asks for it waits:
 * only loading the window again opens the new one, so nothing of the old library is written there. A failure opens it again.
 */
export const replaceDatabase = async <T>(
  work: () => Promise<T>,
): Promise<T> => {
  const open = connection;
  const done = (async () => {
    // A library that does not open has nothing to close, and can still be replaced.
    const database = await open?.catch(() => null);
    await database?.close(DATABASE_NAME);
    return work();
  })();
  const never = new Promise<never>(() => {});
  keep(done.then(() => never, connect)).catch(() => {});
  return done;
};
