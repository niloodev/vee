import type { ImportPlan, ImportReport } from "@/modules/library/services";

export interface ImportDialogProps {
  file: File;
  onClose: () => void;
}

export type ImportStep =
  | { name: "reading" }
  | { name: "ready"; plan: ImportPlan }
  | { name: "importing"; plan: ImportPlan }
  | { name: "done"; report: ImportReport }
  | { name: "failed"; error: string };
