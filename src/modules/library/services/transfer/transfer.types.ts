import type { IItem } from "@/core/models/items";
import type { IProgressEntry } from "@/core/models/progress";
import type { ClearLibraryProps } from "@/modules/library/services/items/items.types";
import type { Message } from "@/shared/i18n";

export type LibraryFileResult =
  | { ok: true; items: unknown[]; progress: unknown[] }
  | { ok: false; error: Message };

export interface ImportPlan {
  created: IItem[];
  updated: IItem[];
  rejected: Message[];
  progress: IProgressEntry[];
  rejectedProgress: number;
}

export type ReadImportResult =
  { ok: true; plan: ImportPlan } | { ok: false; error: Message };

export type ExportResult =
  { ok: true; content: string } | { ok: false; error: Message };

export interface ImportReport {
  created: number;
  updated: number;
  failed: Message[];
}

export type ImportResult =
  { ok: true; report: ImportReport } | { ok: false; error: Message };

export interface ImportLibraryProps extends ClearLibraryProps {
  plan: ImportPlan;
}
