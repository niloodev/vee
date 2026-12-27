import { createAnswer, nothing } from "@/core/controllers/remote";
import * as models from "@/core/models/steam";

import { steamErrors } from "./steam.errors";
import type { ISteamController } from "./steam.types";

const answer = createAnswer(steamErrors);

export const getAccounts: ISteamController["getAccounts"] = () =>
  answer("getAccounts", models.readAccounts);

export const getLocalGames: ISteamController["getLocalGames"] = (account) =>
  answer("getLocalGames", () => models.readLocalGames(account));

export const getStamp: ISteamController["getStamp"] = (account) =>
  answer("getStamp", () => models.readStamp(account));

export const logIn: ISteamController["logIn"] = () =>
  answer("logIn", models.logIn);

export const focusLogin: ISteamController["focusLogin"] = () =>
  answer("focusLogin", () => nothing(models.focusLogin()));

export const cancelLogin: ISteamController["cancelLogin"] = () =>
  answer("cancelLogin", () => nothing(models.cancelLogin()));

export const getLibrary: ISteamController["getLibrary"] = (account) =>
  answer("getLibrary", () => models.readLibrary(account));

export const getDetails: ISteamController["getDetails"] = (id, language) =>
  answer("getDetails", () => models.readDetails(id, language));

export const getImage: ISteamController["getImage"] = (id, shape) =>
  answer("getImage", () => models.readImage(id, shape));

export const openGame: ISteamController["openGame"] = async (id) => {
  const result = await answer("openGame", () => nothing(models.openGame(id)));
  return "error" in result ? { error: steamErrors.notOpened } : result;
};

export const forgetAccess: ISteamController["forgetAccess"] = () =>
  answer("forgetAccess", models.forgetAccess);
