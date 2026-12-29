import { ControllerResult } from "@/core/controllers/controllers.types";
import {
  BackupChoice,
  BackupContents,
  BackupFile,
  BackupFolder,
  StorageInfo,
} from "@/core/models/backup";

import { backupErrors } from "./backup.errors";

export type BackupError = (typeof backupErrors)[keyof typeof backupErrors];

type Result<T> = Promise<ControllerResult<T, BackupError>>;

export interface IBackupController {
  getStorageInfo: () => Result<StorageInfo>;
  createBackup: () => Result<string>;
  getBackupFolder: () => Result<BackupFolder | null>;
  pickBackupFolder: () => Result<BackupFolder | null>;
  forgetBackupFolder: () => Result<null>;
  copyToBackupFolder: () => Result<BackupFolder>;
  listBackups: () => Result<BackupFile[]>;
  pickBackup: () => Result<BackupFile | null>;
  checkBackup: (choice: BackupChoice) => Result<BackupContents>;
  restoreBackup: (choice: BackupChoice) => Result<null>;
}
