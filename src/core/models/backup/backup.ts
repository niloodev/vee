import { invoke } from "@tauri-apps/api/core";

import { getDatabase, replaceDatabase } from "@/core/services/database";

import {
  backupContentsSchema,
  backupFileSchema,
  backupFolderSchema,
} from "./backup.schemas";
import { BackupChoice, IBackupModels, StorageInfo } from "./backup.types";

const getStorageInfo: IBackupModels["getStorageInfo"] = () =>
  invoke<StorageInfo>("storage_info");

const createBackup: IBackupModels["createBackup"] = async () => {
  const database = await getDatabase();
  const path = await invoke<string>("new_backup");
  await database.execute("VACUUM INTO $1", [path]);
  await invoke("prune_backups");
  return path;
};

const getBackupFolder: IBackupModels["getBackupFolder"] = async () =>
  backupFolderSchema.nullable().parse(await invoke("backup_folder"));

const pickBackupFolder: IBackupModels["pickBackupFolder"] = async () =>
  backupFolderSchema.nullable().parse(await invoke("pick_backup_folder"));

const forgetBackupFolder: IBackupModels["forgetBackupFolder"] = () =>
  invoke("forget_backup_folder");

const copyToBackupFolder: IBackupModels["copyToBackupFolder"] = async () =>
  backupFolderSchema.parse(await invoke("copy_to_backup_folder"));

const listBackups: IBackupModels["listBackups"] = async () =>
  backupFileSchema.array().parse(await invoke("list_backups"));

const pickBackup: IBackupModels["pickBackup"] = async () =>
  backupFileSchema.nullable().parse(await invoke("pick_backup"));

const checkBackup: IBackupModels["checkBackup"] = async ({ place, name }) =>
  backupContentsSchema.parse(await invoke("check_backup", { place, name }));

/** Windows only lets the file be replaced while nobody has it open. */
const restoreBackup: IBackupModels["restoreBackup"] = ({
  place,
  name,
}: BackupChoice) =>
  replaceDatabase(() => invoke<void>("restore_backup", { place, name }));

export {
  checkBackup,
  copyToBackupFolder,
  createBackup,
  forgetBackupFolder,
  getBackupFolder,
  getStorageInfo,
  listBackups,
  pickBackup,
  pickBackupFolder,
  restoreBackup,
};
