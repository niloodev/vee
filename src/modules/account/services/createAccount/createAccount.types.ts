import type { IAccount } from "@/core/models/account";

import type { AccountDraft } from "@/modules/account/account.types";
import type { Message } from "@/shared/i18n";

export interface CreateAccountProps {
  data: AccountDraft;
  current: IAccount | null;
  setAccount: (account: IAccount) => void;
}

export type CreateAccountResult = { ok: true } | { ok: false; error: Message };
