import {
  cancelLink,
  checkLink,
  forgetAccess,
  getDetails,
  getImage,
  getLibrary,
  openLink,
  openTitle,
  startLink,
  stremioErrors,
} from "@/core/controllers/stremio";
import { MAX_COUNT, MAX_GENRE_LENGTH, MAX_GENRES } from "@/core/models/items";
import type { StremioMeta, StremioTitle } from "@/core/models/stremio";
import type {
  Connector,
  RemoteTitle,
  TitleDetails,
} from "@/modules/integrations/integrations.types";
import { TYPE_LABELS } from "@/modules/library/library.messages";
import { BANNER_LIMITS, COVER_LIMITS } from "@/shared/utils";

import { loadImage } from "../connectors.utils";
import { episodesOf, minutesOf, positionOf } from "./position";
import {
  MINUTE,
  minutesBetween,
  readState,
  stateOf,
  writeState,
} from "./state";
import {
  changeItem,
  createItem,
  itemKeys,
  keyOf,
  TYPE_OF_KIND,
} from "./stremio.items";
import { messages } from "./stremio.messages";

const CHECK_EVERY = 3000;
const CODE_LASTS = 10 * MINUTE;
/** Less than this is having a look, not watching. */
const MIN_MINUTES = 5;
const MAX_TITLE = 300;
const MAX_SUMMARY = 10_000;

const pause = (time: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });

const connect: Connector["connect"] = async (signal) => {
  // Right away, so a confirmation already on its way saves nothing.
  signal.addEventListener("abort", () => void cancelLink(), { once: true });
  const started = await startLink();
  if ("error" in started) return { ok: false, error: started.error };

  const deadline = Date.now() + CODE_LASTS;
  while (!signal.aborted && Date.now() < deadline) {
    await pause(CHECK_EVERY, signal);
    if (signal.aborted) break;
    const answer = await checkLink();
    // A failed look is not the end: the next one may work.
    if (signal.aborted || "error" in answer || !answer.payload) continue;
    const { id, name } = answer.payload;
    return {
      ok: true,
      account: { accountId: id, accountName: name, access: "" },
    };
  }
  if (signal.aborted) return { ok: false, error: null };
  await cancelLink();
  return { ok: false, error: messages.tooLong };
};

const titles = new Map<string, StremioTitle>();

const wasWatched = (title: StremioTitle) => {
  const { minutes, watched, isWatched } = stateOf(title);
  return isWatched || watched !== "" || minutes >= MIN_MINUTES;
};

const toRemote = (title: StremioTitle): RemoteTitle => ({
  externalId: title._id,
  domain: "media",
  name: title.name.slice(0, MAX_TITLE),
  about: TYPE_LABELS[TYPE_OF_KIND[title.type]],
  kind: title.type,
  seen: writeState(stateOf(title)),
  isSuggested: !title.removed || wasWatched(title),
});

const read: Connector["read"] = async ({ isQuick }) => {
  if (isQuick) return { titles: [] };
  const library = await getLibrary();
  if ("error" in library)
    return {
      titles: [],
      problem: library.error === stremioErrors.expired ? "expired" : "offline",
    };
  // Watched without saving is removed and temporary. Removed alone was taken out by the person.
  const present = library.payload.filter(
    ({ removed, temp }) => !removed || temp,
  );
  titles.clear();
  present.forEach((title) => titles.set(title._id, title));
  return { titles: present.map(toRemote) };
};

const imageOf = ({ type, _id }: StremioTitle, isBanner: boolean) =>
  loadImage(
    getImage(type, _id, isBanner),
    isBanner ? BANNER_LIMITS : COVER_LIMITS,
    stremioErrors.missing,
  );

const genresOf = ({ genres }: StremioMeta) =>
  [...new Set(genres.map((name) => name.trim().slice(0, MAX_GENRE_LENGTH)))]
    .filter(Boolean)
    .slice(0, MAX_GENRES);

const yearOf = ({ releaseInfo }: StremioMeta) =>
  Number(/\d{4}/.exec(releaseInfo)?.[0]) || undefined;

const details: Connector["details"] = async (
  { externalId },
  { withImages, before },
): Promise<TitleDetails | null> => {
  const title = titles.get(externalId);
  if (!title) return null;
  const answer = await getDetails(title.type, externalId);
  if ("error" in answer) return null;

  const { meta, isComplete } = answer.payload;
  const type = TYPE_OF_KIND[title.type];
  const isFilm = type === "Film";
  const length = Math.min(
    MAX_COUNT,
    minutesOf(meta.runtime) || Math.round(title.state.duration / MINUTE),
  );
  const total = isFilm ? length : episodesOf(meta).length;
  const earlier = before === null ? null : readState(before);
  const [position, previous, cover, banner] = await Promise.all([
    positionOf(type, stateOf(title), meta, total),
    earlier ? positionOf(type, earlier, meta, total) : undefined,
    withImages ? imageOf(title, false) : "",
    withImages ? imageOf(title, true) : "",
  ]);

  return {
    title: meta.name.slice(0, MAX_TITLE),
    year: yearOf(meta),
    genres: genresOf(meta),
    summary: meta.description.slice(0, MAX_SUMMARY),
    developer: "",
    publisher: "",
    cover: cover ?? "",
    banner: banner ?? "",
    icon: "",
    total,
    epDuration: isFilm ? 0 : length,
    value: position.value,
    epMinute: position.epMinute,
    isWatched: position.isDone,
    isAtLeast: position.isAtLeast,
    previous,
    isComplete: isComplete && cover !== null && banner !== null,
  };
};

const typeOfTitle = ({ kind }: RemoteTitle) =>
  TYPE_OF_KIND[kind === "movie" ? "movie" : "series"];

export const stremio: Connector = {
  id: "stremio",
  name: "Stremio",
  icon: "tv",
  about: messages.about,
  connectLabel: messages.connect,
  waitingLabel: messages.waiting,
  connect,
  openAgain: async () => {
    const result = await openLink();
    return "error" in result ? result.error : null;
  },
  disconnect: async () => {
    const result = await forgetAccess();
    if ("error" in result || !result.payload) return false;
    titles.clear();
    return true;
  },
  read,
  details,
  titleKeys: (title, found) => {
    const type = typeOfTitle(title);
    return [
      ...(found ? keyOf(type, found.title) : []),
      ...keyOf(type, title.name),
    ];
  },
  itemKeys,
  create: (title, found) => createItem(title, typeOfTitle(title), found),
  change: changeItem,
  minutesBetween,
  outside: {
    label: messages.open,
    open: async (externalId, item) => {
      const isFilm = item.domain === "media" && item.type === "Film";
      const result = await openTitle(isFilm ? "movie" : "series", externalId);
      return "error" in result ? result.error : null;
    },
  },
};
