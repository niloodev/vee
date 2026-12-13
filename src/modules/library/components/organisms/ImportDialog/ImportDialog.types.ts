import type { ImportPlan, ImportReport } from "@/modules/library/services";
import type { Message } from "@/shared/i18n";

export interface ImportDialogProps {
  file: File;
  onClose: () => void;
}

export type ImportStep =
  | { name: "reading" }
  | { name: "ready"; plan: ImportPlan }
  | { name: "importing"; plan: ImportPlan }
  | { name: "done"; report: ImportReport }
  | { name: "failed"; error: Message };
