import { accountErrors } from "@/core/controllers/account";
import type { CoverKeys } from "@/core/models/covers";
import { updateAccount } from "@/modules/account/services/updateAccount";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";

let last: Promise<unknown> = Promise.resolve();

/** One at a time, each over the account the one before left: two at once would bring a removed key back. */
export function saveCoverKey(
  store: AppStoreApi,
  field: keyof CoverKeys,
  key: string,
): Promise<Message | null> {
  const work = last.then(async () => {
    const { account, setAccount } = store.getState();
    if (!account.data) return accountErrors.accountNotValid;
    const result = await updateAccount({
      data: { ...account.data, [field]: key },
      setAccount,
    });
    return result.ok ? null : result.error;
  });
  last = work.catch(() => {});
  return work;
}
