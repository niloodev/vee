import type { Account } from "@/modules/integrations/integrations.types";
import type { Message } from "@/shared/i18n";

export interface ConnectRowProps {
  label: Message;
  /** The ones to choose from, when there is more than one. */
  accounts: Account[];
  accountId?: string;
  /** Whether connecting opens a page outside of Vee. */
  isOutside: boolean;
  onAccount: (accountId: string) => void;
  onConnect: () => void;
}
