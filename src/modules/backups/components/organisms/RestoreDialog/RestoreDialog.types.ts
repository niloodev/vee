import type { BackupContents, BackupFile } from "@/core/models/backup";
import type { Message } from "@/shared/i18n";

export interface RestoreDialogProps {
  onClose: () => void;
}

export type RestoreStep =
  | { name: "choosing"; error?: Message }
  /** `isPicked` when the file came from the picker, and not from the list. */
  | { name: "checking"; isPicked: boolean }
  | { name: "confirming"; file: BackupFile; contents: BackupContents };

export type BackupList =
  | { status: "loading" }
  | { status: "ready"; files: BackupFile[] }
  | { status: "error"; error: Message };
