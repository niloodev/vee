import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/stremio";
import type { IMediaItem } from "@/core/models/items";
import type { StremioMeta, StremioTitle } from "@/core/models/stremio";
import { createBlankItem } from "@/modules/library/rules";

import { minutesOf } from "./position";
import { minutesBetween } from "./state";
import { stremio } from "./stremio";
import { messages } from "./stremio.messages";

vi.mock("@/core/controllers/stremio", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  startLink: vi.fn(),
  checkLink: vi.fn(),
  cancelLink: vi.fn(),
  getLibrary: vi.fn(),
  getDetails: vi.fn(),
  getImage: vi.fn(),
  openTitle: vi.fn(),
  forgetAccess: vi.fn(),
}));

const { stremioErrors } = controllers;
const ok = <T>(payload: T) => ({ message: "", payload });
const MINUTE = 60_000;

const titleOf = (
  state: Partial<StremioTitle["state"]> = {},
  title: Partial<StremioTitle> = {},
): StremioTitle => ({
  _id: "tt1",
  type: "series",
  name: "Dark",
  removed: false,
  temp: false,
  state: {
    lastWatched: "2026-12-01T20:00:00Z",
    timeOffset: 0,
    duration: 0,
    timesWatched: 0,
    flaggedWatched: false,
    video_id: "",
    watched: "",
    ...state,
  },
  ...title,
});

const videosOf = (...seasons: number[]) =>
  seasons.flatMap((count, season) =>
    Array.from({ length: count }, (_, index) => ({
      id: `tt1:${season}:${index + 1}`,
      season,
      episode: index + 1,
      released: "",
    })),
  );

const metaOf = (meta: Partial<StremioMeta> = {}): StremioMeta => ({
  name: "Escuro",
  description: "Uma cidade.",
  genres: ["Drama", "Drama", " "],
  runtime: "50 min",
  releaseInfo: "2017-2020",
  videos: videosOf(2, 3, 4),
  ...meta,
});

const library = (...titles: StremioTitle[]) =>
  vi.mocked(controllers.getLibrary).mockResolvedValue(ok(titles));
const describeAs = (meta: Partial<StremioMeta> = {}) =>
  vi
    .mocked(controllers.getDetails)
    .mockResolvedValue(ok({ meta: metaOf(meta), isComplete: true }));

const read = async () =>
  stremio.read({
    integration: {} as never,
    known: new Map(),
    isQuick: false,
  });

/** What Vee does with a title, from the state seen before to the one of now. */
const follow = async (
  item: Partial<IMediaItem>,
  now: StremioTitle,
  before: StremioTitle | null,
  lastTotal = 7,
) => {
  library(...(before ? [before] : []));
  const seen = before ? (await read()).titles[0].seen : null;
  library(now);
  const [title] = (await read()).titles;
  const details = await stremio.details(title, {
    withImages: false,
    before: seen,
  });
  const base = { ...createBlankItem("media"), title: "Dark", ...item };
  return stremio.change(base as IMediaItem, {
    title,
    details: details!,
    before: seen,
    lastTotal,
  }) as IMediaItem;
};

beforeEach(() => {
  vi.mocked(controllers.cancelLink).mockResolvedValue(ok(null));
  vi.mocked(controllers.getImage).mockResolvedValue({
    error: stremioErrors.missing,
  });
  describeAs();
});

describe("reading the library", () => {
  it("suggests what was saved or watched, and not what was only opened", async () => {
    const watchedOnly = { removed: true, temp: true };
    library(
      titleOf({}, { _id: "saved" }),
      titleOf({ timeOffset: 5 * MINUTE }, { _id: "watched", ...watchedOnly }),
      titleOf({ timeOffset: MINUTE }, { _id: "opened", ...watchedOnly }),
      titleOf({}, { _id: "removed", removed: true }),
    );

    expect(
      (await read()).titles.map(({ externalId, isSuggested }) => [
        externalId,
        isSuggested,
      ]),
    ).toEqual([
      ["saved", true],
      ["watched", true],
      ["opened", false],
    ]);
  });

  it("tells an expired access from a service that does not answer", async () => {
    vi.mocked(controllers.getLibrary).mockResolvedValue({
      error: stremioErrors.expired,
    });
    expect(await read()).toEqual({ titles: [], problem: "expired" });

    vi.mocked(controllers.getLibrary).mockResolvedValue({
      error: stremioErrors.offline,
    });
    expect(await read()).toEqual({ titles: [], problem: "offline" });
  });
});

describe("creating an item", () => {
  const create = async (title: StremioTitle) => {
    library(title);
    const [remote] = (await read()).titles;
    const details = await stremio.details(remote, {
      withImages: true,
      before: null,
    });
    return stremio.create(remote, details) as IMediaItem;
  };

  it("takes the words of the addon and counts the episodes before the current one", async () => {
    const item = await create(
      titleOf({ video_id: "tt1:2:2", timeOffset: 12 * MINUTE }),
    );

    expect(item).toMatchObject({
      type: "Series",
      title: "Escuro",
      synopsis: "Uma cidade.",
      genres: ["Drama"],
      year: 2017,
      total: 7,
      value: 4,
      epMinute: 12,
      epDuration: 50,
      status: "watching",
      cover: "",
    });
  });

  it("marks a watched film as completed, and keeps the minute of one in the middle", async () => {
    describeAs({ runtime: "1h 40min", videos: [] });
    const film = { type: "movie" as const };

    expect(await create(titleOf({ timesWatched: 1 }, film))).toMatchObject({
      type: "Film",
      total: 100,
      value: 100,
      status: "completed",
    });
    expect(
      await create(titleOf({ timeOffset: 30 * MINUTE }, film)),
    ).toMatchObject({ value: 30, total: 100, status: "watching" });
  });

  it("asks again later when an image did not come, but not when there is none", async () => {
    library(titleOf());
    const [remote] = (await read()).titles;
    const ask = () =>
      stremio.details(remote, { withImages: true, before: null });
    expect(await ask()).toMatchObject({ cover: "", isComplete: true });

    vi.mocked(controllers.getImage).mockResolvedValue({
      error: stremioErrors.offline,
    });
    expect(await ask()).toMatchObject({ cover: "", isComplete: false });
  });

  it("leaves in the backlog what was only saved", async () => {
    expect(await create(titleOf())).toMatchObject({
      value: 0,
      status: "backlog",
    });
  });

  it("creates with the name of the library when nobody describes it", async () => {
    vi.mocked(controllers.getDetails).mockResolvedValue({
      error: stremioErrors.offline,
    });

    expect(await create(titleOf())).toMatchObject({
      title: "Dark",
      type: "Series",
      total: 0,
    });
  });
});

describe("following the progress", () => {
  const at = (video: string, minutes = 0) =>
    titleOf({ video_id: video, timeOffset: minutes * MINUTE });

  it("goes where Stremio goes, forward or back, while Vee was not touched", async () => {
    const item = { value: 3, epMinute: 0, total: 7 };

    expect(await follow(item, at("tt1:2:3", 10), at("tt1:2:1"))).toMatchObject({
      value: 5,
      epMinute: 10,
      status: "watching",
    });
    expect(await follow(item, at("tt1:1:2"), at("tt1:2:1"))).toMatchObject({
      value: 1,
    });
  });

  it("only goes ahead when the person moved it in Vee", async () => {
    const moved = { value: 5, total: 7, status: "watching" as const };

    expect(await follow(moved, at("tt1:1:3"), at("tt1:1:2"))).toMatchObject({
      value: 5,
    });
    expect(await follow(moved, at("tt1:2:4"), at("tt1:1:2"))).toMatchObject({
      value: 6,
    });
  });

  it("does not reopen a finished title that is being watched again", async () => {
    const finished = { value: 7, total: 7, status: "completed" as const };

    expect(await follow(finished, at("tt1:1:2"), at("tt1:2:4"))).toMatchObject(
      finished,
    );
  });

  it("reopens a finished series only for an episode that did not exist", async () => {
    const finished = {
      value: 5,
      total: 5,
      epDuration: 50,
      status: "completed" as const,
    };

    expect(await follow(finished, at("tt1:1:2"), at("tt1:2:2"))).toMatchObject(
      finished,
    );
    expect(
      await follow(finished, at("tt1:2:3", 8), at("tt1:2:2")),
    ).toMatchObject({ value: 5, epMinute: 8, total: 7, status: "watching" });
  });

  it("does not lose the place when the person opens a special", async () => {
    const item = { value: 5, epMinute: 10, total: 7, epDuration: 50 };

    expect(
      await follow(item, at("tt1:0:1", 3), at("tt1:2:3", 10)),
    ).toMatchObject(item);
  });

  it("still follows after the place was cut to fit the length of the episode", async () => {
    const item = { value: 4, epMinute: 50, total: 7, epDuration: 50 };

    expect(await follow(item, at("tt1:1:2"), at("tt1:2:2", 52))).toMatchObject({
      value: 1,
      epMinute: 0,
    });
  });

  it("keeps the total the person typed, until there is no room in it", async () => {
    const typed = { value: 3, total: 6, epDuration: 50 };

    expect(await follow(typed, at("tt1:2:3"), at("tt1:2:1"))).toMatchObject({
      value: 5,
      total: 6,
    });
    expect(await follow(typed, at("tt1:2:4", 9), at("tt1:2:1"))).toMatchObject({
      value: 6,
      epMinute: 9,
      total: 7,
    });
    expect(await follow(typed, at("tt1:2:1"), null, 0)).toMatchObject({
      total: 6,
    });
  });

  it("grows the total nobody typed", async () => {
    expect(
      await follow({ value: 3, total: 5 }, at("tt1:2:2"), at("tt1:2:1"), 5),
    ).toMatchObject({ value: 4, total: 7 });
  });

  it("keeps an archived title archived", async () => {
    expect(
      await follow({ status: "archived", value: 0 }, at("tt1:1:2"), titleOf()),
    ).toMatchObject({ status: "archived", value: 1 });
  });

  it("fills only what is empty when it finds the title in the library", async () => {
    expect(
      await follow(
        { value: 6, total: 7, synopsis: "Mine", cover: "a", banner: "b" },
        at("tt1:1:2"),
        null,
      ),
    ).toMatchObject({
      value: 6,
      synopsis: "Mine",
      cover: "a",
      banner: "b",
      genres: ["Drama"],
      year: 2017,
    });
  });
});

describe("finding the title in the library", () => {
  it("looks past accents, case and punctuation, but not past the type", async () => {
    library(titleOf({}, { name: "Pokémon: A Série" }));
    const [title] = (await read()).titles;
    const item = (change: Partial<IMediaItem>) =>
      stremio.itemKeys({
        ...(createBlankItem("media") as IMediaItem),
        ...change,
      });

    const keys = stremio.titleKeys(title);
    expect(item({ title: "pokemon - a serie" })).toEqual(keys);
    expect(item({ title: "Pokemon", subtitle: "Pokémon a série" })).toContain(
      keys[0],
    );
    expect(item({ title: "Pokémon: A Série", type: "Film" })).not.toEqual(keys);
    expect(stremio.itemKeys(createBlankItem("games"))).toEqual([]);
  });
});

describe("connecting", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(controllers.startLink).mockResolvedValue(ok(null));
    vi.mocked(controllers.checkLink).mockResolvedValue(ok(null));
    return () => vi.useRealTimers();
  });

  it("waits for the person, even past a failed look", async () => {
    vi.mocked(controllers.checkLink)
      .mockResolvedValueOnce({ error: stremioErrors.offline })
      .mockResolvedValueOnce(ok(null))
      .mockResolvedValueOnce(ok({ id: "u1", name: "ana@example.com" }));

    const connection = stremio.connect(new AbortController().signal);
    await vi.advanceTimersByTimeAsync(10_000);

    expect(await connection).toEqual({
      ok: true,
      account: { accountId: "u1", accountName: "ana@example.com", access: "" },
    });
  });

  it("forgets the code when the person cancels, without an error", async () => {
    const attempt = new AbortController();
    const connection = stremio.connect(attempt.signal);
    await vi.advanceTimersByTimeAsync(4000);
    attempt.abort();

    expect(await connection).toEqual({ ok: false, error: null });
    expect(controllers.cancelLink).toHaveBeenCalled();
  });

  it("does not connect with an answer that comes after the person cancelled", async () => {
    let answer = () => {};
    vi.mocked(controllers.checkLink).mockImplementation(
      () =>
        new Promise((resolve) => {
          answer = () => resolve(ok({ id: "u1", name: "ana@example.com" }));
        }),
    );
    const attempt = new AbortController();
    const connection = stremio.connect(attempt.signal);
    await vi.advanceTimersByTimeAsync(3000);
    attempt.abort();
    expect(controllers.cancelLink).toHaveBeenCalled();
    answer();

    expect(await connection).toEqual({ ok: false, error: null });
  });

  it("gives up when nobody confirms", async () => {
    const connection = stremio.connect(new AbortController().signal);
    await vi.advanceTimersByTimeAsync(11 * MINUTE);

    expect(await connection).toEqual({ ok: false, error: messages.tooLong });
  });
});

describe("opening in Stremio", () => {
  it("opens the page of the kind of the item and says when it cannot", async () => {
    vi.mocked(controllers.openTitle).mockResolvedValueOnce(ok(null));
    const film = { ...createBlankItem("media"), type: "Film" } as IMediaItem;
    expect(await stremio.outside!.open("tt1", film)).toBeNull();
    expect(controllers.openTitle).toHaveBeenCalledWith("movie", "tt1");

    vi.mocked(controllers.openTitle).mockResolvedValueOnce({
      error: stremioErrors.notOpened,
    });
    expect(await stremio.outside!.open("tt1", film)).toBe(
      stremioErrors.notOpened,
    );
  });
});

describe("small readings", () => {
  it.each([
    ["45 min", 45],
    ["1h 30min", 90],
    ["2h", 120],
    ["24", 24],
    ["1 hr 5 min", 65],
    ["", 0],
    ["unknown", 0],
  ])("reads the length %s", (text, minutes) =>
    expect(minutesOf(text)).toBe(minutes),
  );

  it("measures the time between two states", async () => {
    library(
      titleOf({ lastWatched: "2026-12-01T20:00:00Z" }),
      titleOf({ lastWatched: "2026-12-01T20:40:00Z" }),
      titleOf({ lastWatched: "", timeOffset: 7 * MINUTE }),
    );
    const [first, second, never] = (await read()).titles.map(
      ({ seen }) => seen,
    );

    expect(minutesBetween(first, second)).toBe(40);
    expect(minutesBetween(second, first)).toBe(0);
    expect(minutesBetween(first, never)).toBe(0);
    expect(minutesBetween("", second)).toBe(0);
  });
});
