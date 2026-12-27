import type { Message } from "@/shared/i18n";

export interface WaitingRowProps {
  label: Message;
  openAgainLabel: Message;
  onOpenAgain: () => void;
  onCancel: () => void;
}
