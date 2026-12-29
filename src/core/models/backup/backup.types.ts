import { z } from "zod";

import {
  backupContentsSchema,
  backupFileSchema,
  backupFolderSchema,
} from "./backup.schemas";

export interface StorageInfo {
  database: string;
  backups: string;
}

export type BackupFolder = z.infer<typeof backupFolderSchema>;
export type BackupFile = z.infer<typeof backupFileSchema>;
export type BackupContents = z.infer<typeof backupContentsSchema>;
export type BackupChoice = Pick<BackupFile, "place" | "name">;

export interface IBackupModels {
  getStorageInfo: () => Promise<StorageInfo>;
  createBackup: () => Promise<string>;
  getBackupFolder: () => Promise<BackupFolder | null>;
  pickBackupFolder: () => Promise<BackupFolder | null>;
  forgetBackupFolder: () => Promise<void>;
  copyToBackupFolder: () => Promise<BackupFolder>;
  listBackups: () => Promise<BackupFile[]>;
  pickBackup: () => Promise<BackupFile | null>;
  checkBackup: (choice: BackupChoice) => Promise<BackupContents>;
  restoreBackup: (choice: BackupChoice) => Promise<void>;
}
