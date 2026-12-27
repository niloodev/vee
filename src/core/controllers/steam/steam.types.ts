import type { ControllerResult } from "@/core/controllers/controllers.types";
import type {
  SteamAccount,
  SteamDetails,
  SteamGame,
  SteamLanguage,
  SteamLocalGame,
  SteamShape,
} from "@/core/models/steam";
import type { Message } from "@/shared/i18n";

type Answer<T> = Promise<ControllerResult<T, Message>>;

export interface ISteamController {
  getAccounts: () => Answer<SteamAccount[]>;
  getLocalGames: (account: string) => Answer<SteamLocalGame[] | null>;
  getStamp: (account: string) => Answer<string>;
  logIn: () => Answer<SteamAccount | null>;
  focusLogin: () => Answer<null>;
  cancelLogin: () => Answer<null>;
  checkKey: (account: string, key: string) => Answer<null>;
  saveKey: (key: string) => Answer<null>;
  openKeyPage: () => Answer<null>;
  getLibrary: (account: string) => Answer<SteamGame[]>;
  getDetails: (id: string, language: SteamLanguage) => Answer<SteamDetails>;
  getImage: (id: string, shape: SteamShape) => Answer<Blob>;
  openGame: (id: string) => Answer<null>;
  forgetAccess: () => Answer<boolean>;
}
