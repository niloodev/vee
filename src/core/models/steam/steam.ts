import { z } from "zod";

import { ask } from "@/core/models/remote";

import {
  steamAccountSchema,
  steamDetailsSchema,
  steamGameSchema,
  steamLocalGameSchema,
} from "./steam.schemas";
import type { ISteamModels } from "./steam.types";

/** Skips a game that does not make sense, instead of refusing the whole library. */
const listOf = <T>(schema: z.ZodType<T>, answer: unknown) =>
  z
    .array(z.unknown())
    .parse(answer)
    .flatMap((entry): T[] => {
      const game = schema.safeParse(entry);
      return game.success ? [game.data] : [];
    });

const readAccounts: ISteamModels["readAccounts"] = async () =>
  listOf(steamAccountSchema, await ask("steam_accounts"));

const readLocalGames: ISteamModels["readLocalGames"] = async (account) => {
  const games = await ask("steam_local_games", { account });
  return games === null ? null : listOf(steamLocalGameSchema, games);
};

const readStamp: ISteamModels["readStamp"] = (account) =>
  ask("steam_stamp", { account });

const logIn: ISteamModels["logIn"] = async () =>
  steamAccountSchema.nullable().parse(await ask("steam_login"));

const focusLogin: ISteamModels["focusLogin"] = () => ask("steam_focus_login");

const cancelLogin: ISteamModels["cancelLogin"] = () =>
  ask("steam_cancel_login");

const checkKey: ISteamModels["checkKey"] = (account, key) =>
  ask("steam_check_key", { account, key });

const saveKey: ISteamModels["saveKey"] = (key) =>
  ask("steam_save_key", { key });

const openKeyPage: ISteamModels["openKeyPage"] = () =>
  ask("open_key_page", { page: "steam" });

const readLibrary: ISteamModels["readLibrary"] = async (account) =>
  listOf(steamGameSchema, await ask("steam_library", { account }));

const readDetails: ISteamModels["readDetails"] = async (id, language) =>
  steamDetailsSchema.parse(await ask("steam_details", { id, language }));

const readImage: ISteamModels["readImage"] = async (id, shape) =>
  new Blob([await ask<ArrayBuffer>("steam_image", { id, shape })]);

const openGame: ISteamModels["openGame"] = (id) => ask("steam_open", { id });

const forgetAccess: ISteamModels["forgetAccess"] = () => ask("steam_forget");

export {
  cancelLogin,
  checkKey,
  focusLogin,
  forgetAccess,
  logIn,
  openGame,
  openKeyPage,
  readAccounts,
  readDetails,
  readImage,
  readLibrary,
  readLocalGames,
  readStamp,
  saveKey,
};
