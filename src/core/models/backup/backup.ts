import { invoke } from "@tauri-apps/api/core";

import { getDatabase } from "@/core/services/database";

import { IBackupModels, StorageInfo } from "./backup.types";

const getStorageInfo: IBackupModels["getStorageInfo"] = () =>
  invoke<StorageInfo>("storage_info");

const createBackup: IBackupModels["createBackup"] = async () => {
  const database = await getDatabase();
  const path = await invoke<string>("new_backup");
  await database.execute("VACUUM INTO $1", [path]);
  await invoke("prune_backups");
  return path;
};

export { createBackup, getStorageInfo };
