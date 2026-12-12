import { ControllerResult } from "@/core/controllers/controllers.types";
import { StorageInfo } from "@/core/models/backup";

import { backupErrors } from "./backup.errors";

export type BackupError = (typeof backupErrors)[keyof typeof backupErrors];

export interface IBackupController {
  getStorageInfo: () => Promise<ControllerResult<StorageInfo, BackupError>>;
  createBackup: () => Promise<ControllerResult<string, BackupError>>;
}
