import { accountSchema } from "./account.schemas";
import { AccountRow, IAccount } from "./account.types";

export const toAccount = (row: AccountRow): IAccount => ({
  username: row.username,
  displayName: row.displayName,
  avatar: accountSchema.shape.avatar.catch("").parse(row.avatar),
  mediaColor: accountSchema.shape.mediaColor.catch("").parse(row.mediaColor),
  gamesColor: accountSchema.shape.gamesColor.catch("").parse(row.gamesColor),
  mcpEnabled: row.mcpEnabled === 1,
  mcpKey: row.mcpKey,
  emulator: row.emulator,
  emulatorArgs: row.emulatorArgs,
  tmdbToken: row.tmdbToken,
  steamGridDbKey: row.steamGridDbKey,
  language: accountSchema.shape.language.catch("").parse(row.language),
  checkUpdates: row.checkUpdates === 1,
});

/** SQLite has no booleans: they are kept as 0 and 1. */
export const toStored = (value: string | boolean) =>
  typeof value === "boolean" ? Number(value) : value;
