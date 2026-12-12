export interface StorageInfo {
  database: string;
  backups: string;
}

export interface IBackupModels {
  getStorageInfo: () => Promise<StorageInfo>;
  createBackup: () => Promise<string>;
}
