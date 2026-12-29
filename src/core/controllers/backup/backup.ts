import * as models from "@/core/models/backup";

import { backupErrors } from "./backup.errors";
import { BackupError, IBackupController } from "./backup.types";

/** What the native side answers when it knows the reason. */
const REASONS: Record<string, BackupError> = {
  pickerNotOpened: backupErrors.pickerNotOpened,
  notSaved: backupErrors.folderNotSaved,
  settingsNotRead: backupErrors.folderNotRead,
  notChosen: backupErrors.folderMissing,
  missing: backupErrors.folderMissing,
  notCopied: backupErrors.notCopied,
  notRead: backupErrors.notRead,
  notABackup: backupErrors.notABackup,
  damaged: backupErrors.damaged,
  newer: backupErrors.newer,
  notReplaced: backupErrors.notReplaced,
};

const attempt = async <T>(
  name: string,
  message: string,
  work: () => Promise<T>,
  fallback: BackupError,
) => {
  try {
    return { message, payload: await work() };
  } catch (error) {
    console.error(`${name} failed:`, error);
    const reason = typeof error === "string" ? REASONS[error] : undefined;
    return { error: reason ?? fallback };
  }
};

export const getStorageInfo: IBackupController["getStorageInfo"] = () =>
  attempt(
    "getStorageInfo",
    "Storage found",
    models.getStorageInfo,
    backupErrors.storageNotFound,
  );

export const createBackup: IBackupController["createBackup"] = () =>
  attempt(
    "createBackup",
    "Backup created",
    models.createBackup,
    backupErrors.backupNotCreated,
  );

export const getBackupFolder: IBackupController["getBackupFolder"] = () =>
  attempt(
    "getBackupFolder",
    "Backup folder read",
    models.getBackupFolder,
    backupErrors.folderNotRead,
  );

export const pickBackupFolder: IBackupController["pickBackupFolder"] = () =>
  attempt(
    "pickBackupFolder",
    "Backup folder picked",
    models.pickBackupFolder,
    backupErrors.pickerNotOpened,
  );

export const forgetBackupFolder: IBackupController["forgetBackupFolder"] = () =>
  attempt(
    "forgetBackupFolder",
    "Backup folder forgotten",
    async () => {
      await models.forgetBackupFolder();
      return null;
    },
    backupErrors.folderNotSaved,
  );

export const copyToBackupFolder: IBackupController["copyToBackupFolder"] = () =>
  attempt(
    "copyToBackupFolder",
    "Library copied",
    models.copyToBackupFolder,
    backupErrors.notCopied,
  );

export const listBackups: IBackupController["listBackups"] = () =>
  attempt(
    "listBackups",
    "Backups listed",
    models.listBackups,
    backupErrors.notListed,
  );

export const pickBackup: IBackupController["pickBackup"] = () =>
  attempt(
    "pickBackup",
    "Backup picked",
    models.pickBackup,
    backupErrors.pickerNotOpened,
  );

export const checkBackup: IBackupController["checkBackup"] = (choice) =>
  attempt(
    "checkBackup",
    "Backup checked",
    () => models.checkBackup(choice),
    backupErrors.notRead,
  );

export const restoreBackup: IBackupController["restoreBackup"] = (choice) =>
  attempt(
    "restoreBackup",
    "Backup restored",
    async () => {
      await models.restoreBackup(choice);
      return null;
    },
    backupErrors.notReplaced,
  );
