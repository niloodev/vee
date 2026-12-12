import type { IItem } from "@/core/models/items";
import type { IProgressEntry } from "@/core/models/progress";
import type { ClearLibraryProps } from "@/modules/library/services/items/items.types";

export type LibraryFileResult =
  | { ok: true; items: unknown[]; progress: unknown[] }
  | { ok: false; error: string };

export interface ImportPlan {
  created: IItem[];
  updated: IItem[];
  rejected: string[];
  progress: IProgressEntry[];
  rejectedProgress: number;
}

export type ReadImportResult =
  { ok: true; plan: ImportPlan } | { ok: false; error: string };

export type ExportResult =
  { ok: true; content: string } | { ok: false; error: string };

export interface ImportReport {
  created: number;
  updated: number;
  failed: string[];
}

export type ImportResult =
  { ok: true; report: ImportReport } | { ok: false; error: string };

export interface ImportLibraryProps extends ClearLibraryProps {
  plan: ImportPlan;
}
