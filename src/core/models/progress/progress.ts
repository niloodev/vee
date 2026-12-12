import { getDatabase } from "@/core/services/database";

import { IProgressEntry, IProgressModels } from "./progress.types";

const getProgress: IProgressModels["getProgress"] = async () => {
  const database = await getDatabase();
  return database.select<IProgressEntry[]>(
    "SELECT uid, itemUid, minutes, loggedAt FROM progress_log ORDER BY id",
  );
};

const addProgress: IProgressModels["addProgress"] = async (entry) => {
  const database = await getDatabase();
  const created = {
    ...entry,
    uid: entry.uid ?? crypto.randomUUID(),
    loggedAt: entry.loggedAt ?? new Date().toISOString(),
  };
  await database.execute(
    `INSERT INTO progress_log (uid, itemUid, minutes, loggedAt)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT(uid) DO NOTHING`,
    [created.uid, created.itemUid, created.minutes, created.loggedAt],
  );
  return created;
};

const sumMinutesSince: IProgressModels["sumMinutesSince"] = async (since) => {
  const database = await getDatabase();
  const rows = await database.select<{ minutes: number }[]>(
    "SELECT COALESCE(SUM(minutes), 0) AS minutes FROM progress_log WHERE loggedAt >= $1",
    [since],
  );
  return rows[0].minutes;
};

const clearProgress: IProgressModels["clearProgress"] = async () => {
  const database = await getDatabase();
  await database.execute("DELETE FROM progress_log");
};

export { addProgress, clearProgress, getProgress, sumMinutesSince };
