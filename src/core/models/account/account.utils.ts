import { accountSchema } from "./account.schemas";
import { AccountRow, IAccount } from "./account.types";

export const toAccount = (row: AccountRow): IAccount => ({
  username: row.username,
  displayName: row.displayName,
  avatar: row.avatar,
  mediaColor: row.mediaColor,
  gamesColor: row.gamesColor,
  mcpEnabled: row.mcpEnabled === 1,
  mcpKey: row.mcpKey,
  emulator: row.emulator,
  emulatorArgs: row.emulatorArgs,
  tmdbToken: row.tmdbToken,
  steamGridDbKey: row.steamGridDbKey,
  language: accountSchema.shape.language.catch("").parse(row.language),
});
