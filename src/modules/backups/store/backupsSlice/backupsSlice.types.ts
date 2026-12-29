import type { BackupFolder } from "@/core/models/backup";
import type { Message } from "@/shared/i18n";

export interface BackupsState {
  backups: {
    /** Where the copies go, or null while the person did not choose. */
    folder: BackupFolder | null;
    isCopying: boolean;
    error: Message | null;
  };
}

export interface BackupsActions {
  setBackups: (change: Partial<BackupsState["backups"]>) => void;
}

export type BackupsSlice = BackupsState & BackupsActions;
