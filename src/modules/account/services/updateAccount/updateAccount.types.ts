import type { IAccount } from "@/core/models/account";
import type { Message } from "@/shared/i18n";

export interface UpdateAccountProps {
  data: IAccount;
  setAccount: (account: IAccount) => void;
}

export type UpdateAccountResult =
  { ok: true; account: IAccount } | { ok: false; error: Message };
