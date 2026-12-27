import type { Message } from "@/shared/i18n";

export interface WaitingRowProps {
  label: Message;
  openAgainLabel: Message;
  /** Missing when there is no page to open. */
  onOpenAgain?: () => void;
  onCancel: () => void;
}
