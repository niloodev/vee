import type { LaunchPrompt } from "@/modules/library/hooks";

export interface LaunchDialogProps {
  prompt: LaunchPrompt;
  onConfirm: () => void;
  onClose: () => void;
}
