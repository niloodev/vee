import type { z } from "zod";

import type {
  STEAM_LANGUAGES,
  STEAM_SHAPES,
  steamAccountSchema,
  steamDetailsSchema,
  steamGameSchema,
  steamLocalGameSchema,
} from "./steam.schemas";

export type SteamLanguage = (typeof STEAM_LANGUAGES)[number];
export type SteamShape = (typeof STEAM_SHAPES)[number];
export type SteamAccount = z.infer<typeof steamAccountSchema>;
export type SteamGame = z.infer<typeof steamGameSchema>;
export type SteamLocalGame = z.infer<typeof steamLocalGameSchema>;
export type SteamDetails = z.infer<typeof steamDetailsSchema>;

export interface ISteamModels {
  /** The accounts used on this computer, starting with the one in use. */
  readAccounts: () => Promise<SteamAccount[]>;
  /** Null when this computer does not have the files of the account. */
  readLocalGames: (account: string) => Promise<SteamLocalGame[] | null>;
  /** Changes when Steam writes its files. */
  readStamp: (account: string) => Promise<string>;
  /** Null when the person closed the window. */
  logIn: () => Promise<SteamAccount | null>;
  focusLogin: () => Promise<void>;
  cancelLogin: () => Promise<void>;
  /** Fails when a key of the person does not reach the games of the account. */
  checkKey: (account: string, key: string) => Promise<void>;
  /** Keeps a key in the place of the login. */
  saveKey: (key: string) => Promise<void>;
  openKeyPage: () => Promise<void>;
  /** Every game of the account. Needs the login or a key. */
  readLibrary: (account: string) => Promise<SteamGame[]>;
  readDetails: (id: string, language: SteamLanguage) => Promise<SteamDetails>;
  /** Only for a game whose details were already read. */
  readImage: (id: string, shape: SteamShape) => Promise<Blob>;
  openGame: (id: string) => Promise<void>;
  forgetAccess: () => Promise<boolean>;
}
