import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/steam";
import type { IGameItem } from "@/core/models/items";
import type { SteamLocalGame } from "@/core/models/steam";
import { readState, writeState } from "@/modules/integrations/connectors/games";
import { createFinder } from "@/modules/integrations/engine";
import type { TitleDetails } from "@/modules/integrations/integrations.types";
import { changeStatus, createBlankItem } from "@/modules/library/rules";

import { steam } from "./steam";

vi.mock("@/core/controllers/steam", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getAccounts: vi.fn(),
  getLocalGames: vi.fn(),
  getStamp: vi.fn(),
  logIn: vi.fn(),
  checkKey: vi.fn(),
  saveKey: vi.fn(),
  cancelLogin: vi.fn(),
  getLibrary: vi.fn(),
  getDetails: vi.fn(),
  getImage: vi.fn(),
  openGame: vi.fn(),
}));

const { steamErrors } = controllers;
const ok = <T>(payload: T) => ({ message: "", payload });
const PLAYED = 1_760_000_000;
const ANA = { id: "76561197960265729", name: "Ana" };
const BIA = { id: "76561197960265730", name: "Bia" };

const local = (game: Partial<SteamLocalGame>): SteamLocalGame => ({
  id: "620",
  name: "Portal 2",
  minutes: 0,
  lastPlayed: 0,
  isInstalled: true,
  ...game,
});
const onComputer = (...games: SteamLocalGame[]) =>
  vi.mocked(controllers.getLocalGames).mockResolvedValue(ok(games));

const read = (
  access: "" | "login" = "",
  known = new Map<string, string>(),
  isQuick = false,
) =>
  steam.read({
    integration: { accountId: ANA.id, access } as never,
    known,
    isQuick,
  });

const game = (change: Partial<IGameItem> = {}) =>
  ({
    ...createBlankItem("games"),
    title: "Portal 2",
    launcher: "steam://rungameid/620",
    ...change,
  }) as IGameItem;

const NO_DETAILS: TitleDetails = {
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

/** What Vee does with a game, from the state seen before to the one of now. */
const follow = (
  item: IGameItem,
  now: Partial<ReturnType<typeof readState>>,
  before: Partial<ReturnType<typeof readState>> | null,
  details: Partial<TitleDetails> = {},
) => {
  const stateOf = (state: object) =>
    writeState({ minutes: 0, lastPlayed: 0, isInstalled: true, ...state });
  return steam.change(item, {
    title: { externalId: "620", name: "Portal 2", seen: stateOf(now) } as never,
    details: { ...NO_DETAILS, ...details },
    before: before && stateOf(before),
    lastTotal: 0,
  }) as IGameItem;
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(controllers.getAccounts).mockResolvedValue(ok([ANA, BIA]));
  vi.mocked(controllers.cancelLogin).mockResolvedValue(ok(null));
  vi.mocked(controllers.getImage).mockResolvedValue({
    error: steamErrors.missing,
  });
});

describe("connecting", () => {
  const signal = () => new AbortController().signal;

  it("uses the account of this computer without a login", async () => {
    expect(await steam.connect(signal())).toEqual({
      ok: true,
      account: { accountId: ANA.id, accountName: "Ana", access: "" },
    });
    expect(await steam.connect(signal(), { accountId: BIA.id })).toMatchObject({
      account: { accountName: "Bia" },
    });
    expect(controllers.logIn).not.toHaveBeenCalled();
  });

  it("asks for the login when there is no account here, or for the rest of the library", async () => {
    vi.mocked(controllers.logIn).mockResolvedValue(ok(BIA));
    const whole = {
      ok: true,
      account: { accountId: BIA.id, accountName: "Bia", access: "login" },
    };

    expect(await steam.connect(signal(), { isFull: true })).toEqual(whole);
    vi.mocked(controllers.getAccounts).mockResolvedValue(ok([]));
    expect(await steam.connect(signal())).toEqual(whole);
  });

  it("gives up without an error when the window is closed, and hands over an account that came too late to be deleted", async () => {
    vi.mocked(controllers.logIn).mockResolvedValue(ok(null));
    expect(await steam.connect(signal(), { isFull: true })).toEqual({
      ok: false,
      error: null,
    });

    let finish = () => {};
    vi.mocked(controllers.logIn).mockImplementation(
      () => new Promise((resolve) => (finish = () => resolve(ok(ANA)))),
    );
    const attempt = new AbortController();
    const connection = steam.connect(attempt.signal, { isFull: true });
    attempt.abort();
    expect(controllers.cancelLogin).toHaveBeenCalled();
    finish();
    expect(await connection).toMatchObject({ ok: true });
  });
});

describe("connecting with a key", () => {
  const signal = new AbortController().signal;

  it("keeps the account of this computer and reaches the whole library", async () => {
    vi.mocked(controllers.getAccounts).mockResolvedValue(ok([ANA, BIA]));
    vi.mocked(controllers.saveKey).mockResolvedValue(ok(null));

    expect(
      await steam.connect(signal, { accountId: BIA.id, key: "k" }),
    ).toEqual({
      ok: true,
      account: { accountId: BIA.id, accountName: "Bia", access: "key" },
    });
    expect(controllers.saveKey).toHaveBeenCalledWith("k");
  });

  it("does not connect when the key could not be kept, or the account is gone", async () => {
    vi.mocked(controllers.getAccounts).mockResolvedValue(ok([ANA]));
    vi.mocked(controllers.saveKey).mockResolvedValue({
      error: steamErrors.missing,
    });
    const failure = { ok: false, error: steamErrors.missing };

    expect(
      await steam.connect(signal, { accountId: ANA.id, key: "k" }),
    ).toEqual(failure);
    expect(
      await steam.connect(signal, { accountId: BIA.id, key: "k" }),
    ).toEqual(failure);
  });

  it("finds the key in the line of the page, and names the account", () => {
    const guide = steam.full?.guideOf?.({
      accountId: BIA.id,
      accountName: "Bia",
    });
    const key = "0123456789ABCDEF0123456789ABCDEF";

    expect(guide?.pattern?.exec(`Key: ${key} Domain`)?.[0]).toBe(key);
    expect(guide?.pattern?.exec(`${key}0`)).toBeNull();
    expect(guide?.steps[0].en).toContain("Bia");
  });

  it("tests the key against the connected account", async () => {
    vi.mocked(controllers.checkKey).mockResolvedValue({
      error: steamErrors.keyRefused,
    });

    expect(
      await steam.full
        ?.guideOf?.({ accountId: ANA.id, accountName: "" })
        .check("k"),
    ).toBe(steamErrors.keyRefused);
    expect(controllers.checkKey).toHaveBeenCalledWith(ANA.id, "k");
  });
});

describe("reading the games", () => {
  it("shows what is installed, and not the hours of a game it cannot name", async () => {
    onComputer(
      local({ minutes: 90, lastPlayed: PLAYED }),
      local({ id: "70", name: "", minutes: 5, isInstalled: false }),
    );

    const { titles } = await read();

    expect(titles).toHaveLength(1);
    expect(titles[0]).toMatchObject({ externalId: "620", name: "Portal 2" });
    expect(readState(titles[0].seen)).toEqual({
      minutes: 90,
      lastPlayed: PLAYED,
      isInstalled: true,
    });
  });

  it("goes on with the hours of a known game after it is uninstalled", async () => {
    const known = new Map([
      ["620", writeState({ minutes: 90, lastPlayed: 0, isInstalled: true })],
      ["70", writeState({ minutes: 5, lastPlayed: 0, isInstalled: true })],
    ]);
    onComputer(local({ name: "", minutes: 95, isInstalled: false }));

    const { titles } = await read("", known);

    const states = new Map(
      titles.map(({ externalId, seen }) => [externalId, readState(seen)]),
    );
    expect(states.get("620")).toMatchObject({
      minutes: 95,
      isInstalled: false,
    });
    expect(states.get("70")).toMatchObject({ minutes: 5, isInstalled: false });
    expect(titles.every(({ isNameless }) => isNameless)).toBe(true);
  });

  it("keeps what it knew about a game whose disk is away", async () => {
    const known = (isInstalled: boolean) =>
      new Map([
        ["620", writeState({ minutes: 9, lastPlayed: 0, isInstalled })],
      ]);
    onComputer(local({ name: "", isInstalled: null }));

    for (const isInstalled of [true, false]) {
      const [title] = (await read("", known(isInstalled))).titles;
      expect(readState(title.seen)).toMatchObject({ minutes: 9, isInstalled });
    }
  });

  it("joins the whole library with what is here, taking the most hours", async () => {
    onComputer(local({ minutes: 100 }));
    vi.mocked(controllers.getLibrary).mockResolvedValue(
      ok([
        { id: "620", name: "Portal 2", minutes: 90, lastPlayed: 86_400 },
        { id: "70", name: "Half-Life", minutes: 3, lastPlayed: PLAYED },
      ]),
    );

    const { titles } = await read("login");

    expect(
      titles.map(({ externalId, seen }) => [externalId, readState(seen)]),
    ).toEqual([
      ["620", { minutes: 100, lastPlayed: 0, isInstalled: true }],
      ["70", { minutes: 3, lastPlayed: PLAYED, isInstalled: false }],
    ]);
  });

  it("keeps the hours of this computer coming when the account does not answer", async () => {
    onComputer(local({ minutes: 100 }));
    vi.mocked(controllers.getLibrary).mockResolvedValue({
      error: steamErrors.expired,
    });

    expect(await read("login")).toMatchObject({
      titles: [{ externalId: "620" }],
      problem: "expired",
    });
  });

  it("only looks at this computer when it is in a hurry", async () => {
    onComputer(local({}));
    await read("login", new Map(), true);

    expect(controllers.getLibrary).not.toHaveBeenCalled();
  });

  it("says nothing about the games when there is no Steam to ask", async () => {
    vi.mocked(controllers.getLocalGames).mockResolvedValue(ok(null));
    const known = new Map([["620", ""]]);
    expect(await read("", known)).toEqual({ titles: [], problem: "offline" });

    vi.mocked(controllers.getLocalGames).mockResolvedValue({
      error: steamErrors.offline,
    });
    expect(await read("login", known)).toEqual({
      titles: [],
      problem: "offline",
    });
  });
});

describe("creating and following a game", () => {
  it("creates it ready to play, with the words of the store", async () => {
    onComputer(local({ minutes: 90, lastPlayed: PLAYED }));
    vi.mocked(controllers.getDetails).mockResolvedValue(
      ok({
        name: "Portal 2",
        summary: "Um jogo.",
        developer: "Valve",
        publisher: "Valve",
        released: 1_303_171_200,
        genres: ["Puzzle", "Puzzle"],
      }),
    );
    const [title] = (await read()).titles;
    const found = await steam.details(title, {
      withImages: true,
      before: null,
    });

    expect(steam.create(title, found)).toMatchObject({
      title: "Portal 2",
      status: "installed",
      launcher: "steam://rungameid/620",
      launcherTrusted: true,
      description: "Um jogo.",
      developer: "Valve",
      year: 2011,
      genres: ["Puzzle"],
      playtime: 90,
      lastPlayed: new Date(PLAYED * 1000).toISOString(),
    });
  });

  it("asks again later when the store does not answer, but not when it does not have the game", async () => {
    const title = { externalId: "620", name: "Portal 2" } as never;
    const ask = () => steam.details(title, { withImages: true, before: null });

    vi.mocked(controllers.getDetails).mockResolvedValue({
      error: steamErrors.offline,
    });
    expect(await ask()).toMatchObject({ title: "Portal 2", isComplete: false });
    vi.mocked(controllers.getDetails).mockResolvedValue({
      error: steamErrors.missing,
    });
    expect(await ask()).toMatchObject({ title: "Portal 2", isComplete: true });
  });

  it("does not name a game after its number", async () => {
    vi.mocked(controllers.getDetails).mockResolvedValue({
      error: steamErrors.missing,
    });
    const title = { externalId: "620", name: "620", isNameless: true } as never;

    expect(
      await steam.details(title, { withImages: true, before: null }),
    ).toMatchObject({ title: "" });
  });

  it("adds the hours and never takes them back", () => {
    const played = follow(game(), { minutes: 90, lastPlayed: PLAYED }, {});
    expect(played.playtime).toBe(90);

    const recent = "2026-12-20T10:00:00.000Z";
    expect(
      follow(
        game({ playtime: 200, lastPlayed: recent }),
        { minutes: 90, lastPlayed: PLAYED },
        {},
      ),
    ).toMatchObject({ playtime: 200, lastPlayed: recent });
  });

  it("moves between installed and not installed, and an archived one stays archived", () => {
    const gone = follow(game(), { isInstalled: false }, {});
    expect(gone.status).toBe("uninstalled");
    expect(follow(gone, {}, { isInstalled: false }).status).toBe("installed");

    const archived = changeStatus(game(), "archived") as IGameItem;
    expect(follow(archived, { isInstalled: false }, {})).toMatchObject({
      status: "archived",
      prevStatus: "uninstalled",
    });
  });

  it("leaves the status alone when nothing was installed or removed, or the game opens another way", () => {
    expect(
      follow(game({ status: "uninstalled" }), { minutes: 9 }, {}).status,
    ).toBe("uninstalled");
    expect(
      follow(game({ launcher: "C:\\mod.exe" }), { isInstalled: false }, {}),
    ).toMatchObject({ status: "installed", launcher: "C:\\mod.exe" });
  });

  it("fills only what is empty in a game that was already here", () => {
    const mine = game({ description: "Mine", launcher: "" });

    expect(
      follow(mine, {}, null, { summary: "Store", developer: "Valve" }),
    ).toMatchObject({
      description: "Mine",
      developer: "Valve",
      launcher: "steam://rungameid/620",
    });
  });

  it("never replaces the images nor the words of the person", () => {
    const store = {
      cover: "steam",
      banner: "steam",
      icon: "steam",
      title: "Steam",
      summary: "Steam",
      genres: ["Steam"],
      publisher: "Steam",
      year: 2011,
    };
    const mine = {
      title: "Mine",
      cover: "mine",
      banner: "mine",
      icon: "mine",
      description: "Mine",
      genres: ["Mine"],
      publisher: "Mine",
      year: 1999,
      color: "#ff0000",
      rating: 4,
    };

    expect(follow(game(mine), {}, null, store)).toMatchObject(mine);
    expect(follow(game(mine), { minutes: 9 }, {}, store)).toMatchObject(mine);
    expect(follow(game({ banner: "mine" }), {}, null, store)).toMatchObject({
      cover: "steam",
      banner: "mine",
      icon: "steam",
    });
  });

  it("does not trust arguments nobody confirmed because of its own link", () => {
    const imported = { launcher: "", launcherTrusted: false };

    expect(
      follow(game({ ...imported, launcherArgs: "/c calc" }), {}, null),
    ).toMatchObject({ launcherTrusted: false });
    expect(follow(game(imported), {}, null).launcherTrusted).toBe(true);
  });

  it("finds a game by its id even when the year was changed", () => {
    const mine = { ...game({ year: 1990, title: "Portal" }), uid: "p" };
    const title = { externalId: "620", name: "Portal" } as never;
    const find = (item: IGameItem) => createFinder(steam, [item], []);
    const details = { ...NO_DETAILS, year: 2011 };

    expect(find(mine)(title, details)).toBe(mine);
    expect(find({ ...mine, launcher: "" })(title, details)).toBeUndefined();
  });

  it("does not take a game for another with the same name", () => {
    const prey = { ...game({ title: "Prey" }), uid: "p" };
    const find = createFinder(steam, [prey], []);

    expect(find({ externalId: "3970", name: "Prey" } as never)).toBeUndefined();
    expect(find({ externalId: "620", name: "Prey" } as never)).toBe(prey);
  });

  it("does not take a port that RecompLauncher opens for the game of the store", () => {
    const port = game({
      launcher: "C:\\Apps\\RecompLauncher\\recomplauncher.exe",
      launcherArgs: "--play portal2-recomp",
    });

    expect(steam.itemKeys(port)).toEqual([]);
  });

  it("finds the game by its link first", () => {
    const title = { externalId: "620", name: "Portal™ 2" } as never;

    expect(steam.titleKeys(title)[0]).toBe(
      steam.itemKeys(game({ title: "Other", launcher: "steam://run/620" }))[0],
    );
    expect(steam.itemKeys(createBlankItem("media"))).toEqual([]);
  });

  it("finds a game by its name when another program opens it, such as an emulator", () => {
    const title = { externalId: "620", name: "Portal 2" } as never;
    const [key] = steam.itemKeys(
      game({
        title: "Portal 2",
        launcher: "C:\\mgba.exe",
        launcherArgs: '"D:\\a.gba"',
      }),
    );

    expect(steam.titleKeys(title)).toContain(key);
  });
});

describe("watching this computer", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("tells when Steam writes something, and stops when asked", async () => {
    const onChange = vi.fn();
    vi.mocked(controllers.getStamp).mockResolvedValue(ok("1"));
    const stop = steam.watch!({ accountId: ANA.id } as never, onChange);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onChange).not.toHaveBeenCalled();

    vi.mocked(controllers.getStamp).mockResolvedValue(ok("2"));
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onChange).toHaveBeenCalledTimes(1);

    stop();
    vi.mocked(controllers.getStamp).mockResolvedValue(ok("3"));
    await vi.advanceTimersByTimeAsync(120_000);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
