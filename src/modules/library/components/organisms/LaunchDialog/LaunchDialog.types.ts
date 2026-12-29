import type { LaunchPrompt } from "@/modules/library/hooks";

export interface LaunchDialogProps {
  prompt: LaunchPrompt;
  onConfirm: () => void;
  /** Left out when there is no game to see, or its page is already open. */
  onSeeGame?: () => void;
  onClose: () => void;
}
