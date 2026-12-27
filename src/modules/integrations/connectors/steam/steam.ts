import {
  cancelLogin,
  checkKey,
  focusLogin,
  forgetAccess,
  getAccounts,
  getDetails,
  getImage,
  getLibrary,
  getLocalGames,
  getStamp,
  logIn,
  openGame,
  openKeyPage,
  saveKey,
  steamErrors,
} from "@/core/controllers/steam";
import { MAX_GENRE_LENGTH, MAX_GENRES } from "@/core/models/items";
import type { SteamGame, SteamLocalGame } from "@/core/models/steam";
import type {
  Account,
  Connector,
  KeyGuide,
  Problem,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import { BANNER_LIMITS, COVER_LIMITS, ICON_LIMITS } from "@/shared/utils";

import { loadImage } from "../connectors.utils";
import { joinStates, readState, writeState } from "./state";
import { changeItem, createItem, itemKeys, keysOf } from "./steam.items";
import { messages } from "./steam.messages";

const LOOK_EVERY = 60_000;
const KEY_LENGTH = 32;
const KEY = /\b[0-9a-f]{32}\b/i;
const MAX_LABEL = 300;
const MAX_SUMMARY = 10_000;

const readAccounts = async () => {
  const accounts = await getAccounts();
  if ("error" in accounts) return [];
  return accounts.payload.map(({ id, name }) => ({
    accountId: id,
    accountName: name,
  }));
};

const connectHere = async (accountId?: string) => {
  const accounts = await readAccounts();
  return accountId
    ? accounts.find((account) => account.accountId === accountId)
    : accounts.at(0);
};

const connectWithKey = async (accountId: string | undefined, key: string) => {
  const here = await connectHere(accountId);
  if (!here) return { ok: false as const, error: steamErrors.missing };
  const saved = await saveKey(key);
  return "error" in saved
    ? { ok: false as const, error: saved.error }
    : { ok: true as const, account: { ...here, access: "key" as const } };
};

const guideOf = ({ accountId, accountName }: Account): KeyGuide => ({
  name: "Steam",
  steps: [
    messages.keyLogIn(accountName || accountId),
    messages.keyDomain,
    messages.keyCopy,
  ],
  maxLength: KEY_LENGTH,
  pattern: KEY,
  openPage: async () => {
    const result = await openKeyPage();
    return "error" in result ? result.error : null;
  },
  check: async (key) => {
    const result = await checkKey(accountId, key);
    return "error" in result ? result.error : null;
  },
});

/** Reads the account of this computer right away. The login is for the rest of the library, or for when there is none here. */
const connect: Connector["connect"] = async (
  signal,
  { accountId, isFull, key } = {},
) => {
  if (key) return connectWithKey(accountId, key);
  const here = isFull ? undefined : await connectHere(accountId);
  if (signal.aborted) return { ok: false, error: null };
  if (here) return { ok: true, account: { ...here, access: "" } };

  const cancel = () => void cancelLogin();
  signal.addEventListener("abort", cancel, { once: true });
  const login = await logIn();
  signal.removeEventListener("abort", cancel);
  if ("error" in login)
    return { ok: false, error: signal.aborted ? null : login.error };
  // An account that comes after the person cancelled goes on: whoever asked deletes its access.
  if (!login.payload) return { ok: false, error: null };
  const { id, name } = login.payload;
  return {
    ok: true,
    account: { accountId: id, accountName: name, access: "login" },
  };
};

const byId = <Game extends SteamGame>(games: Game[]) =>
  new Map(games.map((game) => [game.id, game]));

const toRemote = (
  id: string,
  known: string | undefined,
  here?: SteamLocalGame,
  owned?: SteamGame,
): RemoteTitle => {
  const name = owned?.name || here?.name || "";
  const before = readState(known);
  // Not being able to tell is not the same as being uninstalled.
  const isInstalled =
    here?.isInstalled === null
      ? before.isInstalled
      : (here?.isInstalled ?? false);
  const state = joinStates(isInstalled, here, owned, before);
  return {
    externalId: id,
    domain: "games",
    name: name || id,
    isNameless: name === "",
    about: messages.state(isInstalled, state.minutes),
    seen: writeState(state),
    isSuggested: true,
  };
};

const problemOf = (error: unknown): Problem =>
  error === steamErrors.expired ? "expired" : "offline";

/** What this computer knows still counts when the account does not answer. */
const read: Connector["read"] = async ({ integration, known, isQuick }) => {
  const { accountId, access } = integration;
  const isWhole = access !== "" && !isQuick;
  const [local, library] = await Promise.all([
    getLocalGames(accountId),
    isWhole ? getLibrary(accountId) : null,
  ]);
  if ("error" in local) return { titles: [], problem: "offline" };
  const hasLocal = local.payload !== null;
  const here = byId(local.payload ?? []);
  const owned = byId(library && "payload" in library ? library.payload : []);

  const problem =
    library && "error" in library ? problemOf(library.error) : undefined;

  // Without Steam here and without an answer from the account, nobody knows anything.
  if (!hasLocal && owned.size === 0)
    return { titles: [], problem: isWhole ? problem : "offline" };

  // A game that left both lists was uninstalled, or is not in the account anymore.
  const titles = [
    ...new Set([...known.keys(), ...owned.keys(), ...here.keys()]),
  ]
    .map((id) => toRemote(id, known.get(id), here.get(id), owned.get(id)))
    // The hours of a game Vee never saw, and that has no name, are of no use.
    .filter(
      ({ externalId, isNameless }) => !isNameless || known.has(externalId),
    )
    .toSorted((a, b) => b.name.localeCompare(a.name));
  return { titles, problem };
};

/** The store answers in the language of the interface. */
const languageOf = () =>
  document.documentElement.lang === "pt-BR" ? "brazilian" : "english";

const EMPTY: TitleDetails = {
  title: "",
  genres: [],
  summary: "",
  developer: "",
  publisher: "",
  cover: "",
  banner: "",
  icon: "",
  total: 0,
  epDuration: 0,
  value: 0,
  epMinute: 0,
  isWatched: false,
  isComplete: true,
};

const LIMITS = {
  cover: COVER_LIMITS,
  banner: BANNER_LIMITS,
  icon: ICON_LIMITS,
};

const imageOf = (id: string, shape: keyof typeof LIMITS) =>
  loadImage(getImage(id, shape), LIMITS[shape], steamErrors.missing);

const details: Connector["details"] = async (
  { externalId, name: shown, isNameless },
  { withImages },
): Promise<TitleDetails> => {
  const name = isNameless ? "" : shown;
  if (!withImages) return { ...EMPTY, title: name };
  const answer = await getDetails(externalId, languageOf());
  if ("error" in answer)
    // Out of the store is an answer. The others are worth asking again.
    return {
      ...EMPTY,
      title: name,
      isComplete: answer.error === steamErrors.missing,
    };

  const found = answer.payload;
  const [cover, banner, icon] = await Promise.all([
    imageOf(externalId, "cover"),
    imageOf(externalId, "banner"),
    imageOf(externalId, "icon"),
  ]);
  return {
    ...EMPTY,
    title: (found.name || name).slice(0, MAX_LABEL),
    year:
      found.released > 0
        ? new Date(found.released * 1000).getUTCFullYear()
        : undefined,
    genres: [
      ...new Set(
        found.genres.map((genre) => genre.trim().slice(0, MAX_GENRE_LENGTH)),
      ),
    ]
      .filter(Boolean)
      .slice(0, MAX_GENRES),
    summary: found.summary.slice(0, MAX_SUMMARY),
    developer: found.developer.slice(0, MAX_LABEL),
    publisher: found.publisher.slice(0, MAX_LABEL),
    cover: cover ?? "",
    banner: banner ?? "",
    icon: icon ?? "",
    isComplete: [cover, banner, icon].every((image) => image !== null),
  };
};

const watch: Connector["watch"] = ({ accountId }, onChange) => {
  let last: string | null = null;
  const look = async () => {
    const stamp = await getStamp(accountId);
    if ("error" in stamp) return;
    if (last !== null && stamp.payload !== last) onChange();
    last = stamp.payload;
  };
  void look();
  const timer = setInterval(() => void look(), LOOK_EVERY);
  return () => clearInterval(timer);
};

export const steam: Connector = {
  id: "steam",
  name: "Steam",
  icon: "gamepad",
  about: messages.about,
  connectLabel: messages.connect,
  waitingLabel: messages.waiting,
  openAgainLabel: messages.showWindow,
  full: { label: messages.full, about: messages.fullAbout, guideOf },
  accounts: readAccounts,
  connect,
  openAgain: async () => {
    const result = await focusLogin();
    return "error" in result ? result.error : null;
  },
  disconnect: async () => {
    const result = await forgetAccess();
    return "payload" in result && result.payload;
  },
  read,
  details,
  titleKeys: ({ externalId, name }, found) => [
    ...keysOf(externalId, name),
    ...keysOf(undefined, found?.title ?? ""),
  ],
  itemKeys,
  create: createItem,
  change: changeItem,
  minutesBetween: () => 0,
  outside: {
    label: messages.open,
    open: async (externalId) => {
      const result = await openGame(externalId);
      return "error" in result ? result.error : null;
    },
  },
  watch,
};
