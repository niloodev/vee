import {
  createBackup as createBackupModel,
  getStorageInfo as getStorageInfoModel,
} from "@/core/models/backup";

import { backupErrors } from "./backup.errors";
import { IBackupController } from "./backup.types";

export const getStorageInfo: IBackupController["getStorageInfo"] = async () => {
  try {
    return { message: "Storage found", payload: await getStorageInfoModel() };
  } catch (error) {
    console.error("getStorageInfo failed:", error);
    return { error: backupErrors.storageNotFound };
  }
};

export const createBackup: IBackupController["createBackup"] = async () => {
  try {
    return { message: "Backup created", payload: await createBackupModel() };
  } catch (error) {
    console.error("createBackup failed:", error);
    return { error: backupErrors.backupNotCreated };
  }
};
