import { getDatabase } from "@/core/services/database";

import { AccountRow, IAccountModels } from "./account.types";
import { toAccount } from "./account.utils";

const COLUMNS = [
  "username",
  "displayName",
  "avatar",
  "mediaColor",
  "gamesColor",
  "mcpEnabled",
  "mcpKey",
  "emulator",
  "emulatorArgs",
  "tmdbToken",
  "steamGridDbKey",
  "language",
] as const satisfies (keyof AccountRow)[];

const getAccount: IAccountModels["getAccount"] = async () => {
  const database = await getDatabase();
  const rows = await database.select<AccountRow[]>(
    `SELECT ${COLUMNS.join(", ")} FROM account WHERE id = 1`,
  );
  return rows.length > 0 ? toAccount(rows[0]) : null;
};

const saveAccount: IAccountModels["saveAccount"] = async (account) => {
  const database = await getDatabase();
  const placeholders = COLUMNS.map((_, index) => `$${index + 1}`);
  const updates = COLUMNS.map((column) => `${column} = excluded.${column}`);
  await database.execute(
    `INSERT INTO account (id, ${COLUMNS.join(", ")})
     VALUES (1, ${placeholders.join(", ")})
     ON CONFLICT(id) DO UPDATE SET ${updates.join(", ")}`,
    COLUMNS.map((column) =>
      column === "mcpEnabled" ? Number(account.mcpEnabled) : account[column],
    ),
  );
  return account;
};

export const accountModels: IAccountModels = { getAccount, saveAccount };

export { getAccount, saveAccount };
