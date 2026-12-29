import type { BackupContents, BackupFile } from "@/core/models/backup";
import type { Message } from "@/shared/i18n";

type Failure = { ok: false; error: Message };

export type BackupResult = { ok: true } | Failure;
export type BackupsFound = { ok: true; files: BackupFile[] } | Failure;
export type BackupPicked = { ok: true; file: BackupFile | null } | Failure;
export type BackupChecked = { ok: true; contents: BackupContents } | Failure;
