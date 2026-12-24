import { z } from "zod";

import { accountSchema } from "./account.schemas";

export type IAccount = z.infer<typeof accountSchema>;

export interface AccountRow {
  username: string;
  displayName: string;
  avatar: string;
  mediaColor: string;
  gamesColor: string;
  mcpEnabled: number;
  mcpKey: string;
  emulator: string;
  emulatorArgs: string;
  tmdbToken: string;
  steamGridDbKey: string;
  language: string;
  checkUpdates: number;
}

export interface IAccountModels {
  getAccount: () => Promise<IAccount | null>;
  saveAccount: (account: IAccount) => Promise<IAccount>;
}
