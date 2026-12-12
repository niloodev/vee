import { accountErrors, saveAccount } from "@/core/controllers/account";
import { accountSchema } from "@/core/models/account";

import type {
  CreateAccountProps,
  CreateAccountResult,
} from "./createAccount.types";

export async function createAccount({
  data,
  current,
  setAccount,
}: CreateAccountProps): Promise<CreateAccountResult> {
  const parsed = accountSchema.safeParse({ ...current, ...data });
  if (!parsed.success)
    return { ok: false, error: accountErrors.accountNotValid };

  const result = await saveAccount(parsed.data);
  if ("error" in result) return { ok: false, error: result.error };

  setAccount(result.payload);
  return { ok: true };
}
