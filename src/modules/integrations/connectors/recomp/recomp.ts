import {
  getDetails,
  getImage,
  getLibrary,
  getStamp,
  openGame,
  recompErrors,
} from "@/core/controllers/recomp";
import { MAX_LABEL, MAX_TEXT } from "@/core/models/items";
import type { RecompGame } from "@/core/models/recomp";
import {
  joinStates,
  keysOf,
  NO_DETAILS,
  readState,
  SHAPE_LIMITS,
  watchStamp,
  writeState,
} from "@/modules/integrations/connectors/games";
import type {
  Connector,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";

import { genresOf, loadImage } from "../connectors.utils";
import { changeItem, createItem, itemKeys } from "./recomp.items";
import { messages } from "./recomp.messages";

/** There is one library for this computer, and nobody to log in. */
const HERE = { accountId: "", accountName: "" };

const connect: Connector["connect"] = async (signal) => {
  const library = await getLibrary();
  if (signal.aborted) return { ok: false, error: null };
  if ("error" in library) return { ok: false, error: library.error };
  return library.payload === null
    ? { ok: false, error: recompErrors.notHere }
    : { ok: true, account: { ...HERE, access: "" } };
};

interface Found {
  id: string;
  program: string;
  /** The state seen before, when there is one. */
  known?: string;
  game?: RecompGame;
  /** Whether another port here has the same name. */
  isShared: boolean;
}

const toRemote = ({
  id,
  program,
  known,
  game,
  isShared,
}: Found): RemoteTitle => {
  const name = game?.name ?? "";
  const isInstalled = game?.isInstalled ?? false;
  const state = joinStates(isInstalled, game, readState(known));
  const project = isShared ? (game?.project ?? "") : "";
  return {
    externalId: id,
    domain: "games",
    name: name || id,
    isNameless: name === "",
    about: messages.state(project, isInstalled, state.minutes),
    // The launcher in another folder is news too: the game has to be opened from there.
    seen: writeState(state, program),
    // One that was removed without being played says nothing about the person.
    isSuggested: isInstalled || state.minutes > 0,
    program,
  };
};

const read: Connector["read"] = async ({ known }) => {
  const library = await getLibrary();
  // Without an answer nobody knows if a game is still here.
  if ("error" in library)
    return { titles: [], problem: "offline", error: library.error };
  if (library.payload === null)
    return { titles: [], problem: "offline", error: recompErrors.notHere };
  const { program, games } = library.payload;
  const byId = new Map(games.map((game) => [game.id, game]));
  const isShared = (game?: RecompGame) =>
    games.filter(({ name }) => name === game?.name).length > 1;
  const titles = [...new Set([...known.keys(), ...byId.keys()])]
    .map((id) =>
      toRemote({
        id,
        program,
        known: known.get(id),
        game: byId.get(id),
        isShared: isShared(byId.get(id)),
      }),
    )
    .filter(
      ({ externalId, isNameless }) => !isNameless || known.has(externalId),
    )
    .toSorted((a, b) => b.name.localeCompare(a.name));
  return { titles };
};

const imageOf = (id: string, shape: keyof typeof SHAPE_LIMITS) =>
  loadImage(getImage(id, shape), SHAPE_LIMITS[shape], recompErrors.missing);

const details: Connector["details"] = async (
  { externalId, name: shown, isNameless },
  { withImages },
): Promise<TitleDetails> => {
  const name = isNameless ? "" : shown;
  if (!withImages) return { ...NO_DETAILS, title: name };
  const answer = await getDetails(externalId);
  if ("error" in answer)
    // A game added by hand is not in the catalog, and never will be.
    return {
      ...NO_DETAILS,
      title: name,
      isComplete: answer.error === recompErrors.missing,
    };

  const found = answer.payload;
  const [cover, banner, icon] = await Promise.all([
    imageOf(externalId, "cover"),
    imageOf(externalId, "banner"),
    imageOf(externalId, "icon"),
  ]);
  return {
    ...NO_DETAILS,
    title: (found.name || name).slice(0, MAX_LABEL),
    year: found.year || undefined,
    genres: genresOf(found.genres),
    summary: found.summary.slice(0, MAX_TEXT),
    developer: found.developer.slice(0, MAX_LABEL),
    publisher: found.publisher.slice(0, MAX_LABEL),
    cover: cover ?? "",
    banner: banner ?? "",
    icon: icon ?? "",
    isComplete: [cover, banner, icon].every((image) => image !== null),
  };
};

export const recomp: Connector = {
  id: "recomp",
  name: "RecompLauncher",
  icon: "monitor",
  about: messages.about,
  connectLabel: messages.connect,
  waitingLabel: messages.waiting,
  accounts: async () => [HERE],
  connect,
  disconnect: async () => true,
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
  watch: (_, onChange) => watchStamp(getStamp, onChange),
};
