import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/recomp";
import type { IGameItem } from "@/core/models/items";
import type { RecompGame } from "@/core/models/recomp";
import {
  NO_DETAILS,
  readState,
  writeState,
} from "@/modules/integrations/connectors/games";
import type { PlayState } from "@/modules/integrations/connectors/games";
import { createFinder } from "@/modules/integrations/engine";
import type { TitleDetails } from "@/modules/integrations/integrations.types";
import {
  changeStatus,
  createBlankItem,
  launchCommandOf,
} from "@/modules/library/rules";

import { recomp } from "./recomp";

vi.mock("@/core/controllers/recomp", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getLibrary: vi.fn(),
  getStamp: vi.fn(),
  getDetails: vi.fn(),
  getImage: vi.fn(),
  openGame: vi.fn(),
}));

const { recompErrors } = controllers;
const ok = <T>(payload: T) => ({ message: "", payload });
const PLAYED = 1_798_395_504;
const PROGRAM = "C:\\My Apps\\RecompLauncher\\recomplauncher.exe";

const port = (change: Partial<RecompGame> = {}): RecompGame => ({
  id: "ttydrecomp",
  name: "Paper Mario",
  project: "TTYDRecomp",
  minutes: 7,
  lastPlayed: PLAYED,
  isInstalled: true,
  ...change,
});
const onComputer = (...games: RecompGame[]) =>
  vi
    .mocked(controllers.getLibrary)
    .mockResolvedValue(ok({ program: PROGRAM, games }));

const readAt = async (program: string) => {
  vi.mocked(controllers.getLibrary).mockResolvedValue(
    ok({ program, games: [port()] }),
  );
  return (await read()).titles[0];
};

const read = (known = new Map<string, string>()) =>
  recomp.read({ integration: {} as never, known, isQuick: false });

const game = (change: Partial<IGameItem> = {}) =>
  ({
    ...createBlankItem("games"),
    title: "Paper Mario",
    launcher: PROGRAM,
    launcherArgs: "--play ttydrecomp",
    ...change,
  }) as IGameItem;

const stateOf = (state: Partial<PlayState>) =>
  writeState({ minutes: 0, lastPlayed: 0, isInstalled: true, ...state });

/** What Vee does with a game, from the state seen before to the one of now. */
const follow = (
  item: IGameItem,
  now: Partial<PlayState>,
  before: Partial<PlayState> | null,
  details: Partial<TitleDetails> = {},
) =>
  recomp.change(item, {
    title: {
      externalId: "ttydrecomp",
      name: "Paper Mario",
      seen: stateOf(now),
      program: PROGRAM,
    } as never,
    details: { ...NO_DETAILS, ...details },
    before: before && stateOf(before),
    lastTotal: 0,
  }) as IGameItem;

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(controllers.getImage).mockResolvedValue({
    error: recompErrors.missing,
  });
});

describe("connecting", () => {
  const signal = () => new AbortController().signal;

  it("needs nothing but the launcher on this computer", async () => {
    onComputer();
    expect(await recomp.connect(signal())).toEqual({
      ok: true,
      account: { accountId: "", accountName: "", access: "" },
    });
  });

  it("says when the launcher is not here, or cannot be read", async () => {
    vi.mocked(controllers.getLibrary).mockResolvedValue(ok(null));
    expect(await recomp.connect(signal())).toEqual({
      ok: false,
      error: recompErrors.notHere,
    });

    const error = recompErrors.offline;
    vi.mocked(controllers.getLibrary).mockResolvedValue({ error });
    expect(await recomp.connect(signal())).toEqual({ ok: false, error });
  });

  it("gives up without an error when the person cancels", async () => {
    onComputer();
    const attempt = new AbortController();
    attempt.abort();
    expect(await recomp.connect(attempt.signal)).toEqual({
      ok: false,
      error: null,
    });
  });
});

describe("reading the games", () => {
  it("suggests what is installed or was played, from the last name to the first as the preview expects", async () => {
    onComputer(
      port(),
      port({
        id: "recompia",
        name: "Pokopia",
        project: "Recompia",
        minutes: 25,
        isInstalled: false,
      }),
      port({
        id: "newsuperpaperbros",
        name: "Super Paper Mario",
        project: "",
        minutes: 0,
        isInstalled: false,
      }),
    );

    const { titles, problem } = await read();

    expect(problem).toBeUndefined();
    expect(
      titles.map(({ name, isSuggested, about }) => [
        name,
        isSuggested,
        about.en,
      ]),
    ).toEqual([
      ["Super Paper Mario", false, "Not installed"],
      ["Pokopia", true, "Not installed · 25m"],
      ["Paper Mario", true, "Installed · 7m"],
    ]);
    expect(readState(titles[2].seen)).toEqual({
      minutes: 7,
      lastPlayed: PLAYED,
      isInstalled: true,
    });
  });

  it("tells two ports of the same game apart by their projects", async () => {
    onComputer(
      port(),
      port({ id: "ttyd-switch", project: "TTYD Switch", isInstalled: false }),
    );

    const { titles } = await read();

    expect(titles.map(({ about }) => about.en)).toEqual([
      "TTYDRecomp · Installed · 7m",
      "TTYD Switch · Not installed · 7m",
    ]);
  });

  it("changes nothing when the launcher cannot be read or left this computer", async () => {
    const known = new Map([["ttydrecomp", stateOf({ minutes: 7 })]]);
    const nobodyKnows = { titles: [], problem: "offline" };

    vi.mocked(controllers.getLibrary).mockResolvedValue(ok(null));
    expect(await read(known)).toEqual({
      ...nobodyKnows,
      error: recompErrors.notHere,
    });
    vi.mocked(controllers.getLibrary).mockResolvedValue({
      error: recompErrors.offline,
    });
    expect(await read(known)).toEqual({
      ...nobodyKnows,
      error: recompErrors.offline,
    });
  });

  it("follows a known game that left the launcher, with the hours it had", async () => {
    onComputer();
    const known = new Map([["ttydrecomp", stateOf({ minutes: 7 })]]);

    const [title] = (await read(known)).titles;

    expect(title.isNameless).toBe(true);
    expect(readState(title.seen)).toMatchObject({
      minutes: 7,
      isInstalled: false,
    });
  });

  it("sees a launcher that moved as news, and a date from the future as none", async () => {
    onComputer(port({ lastPlayed: PLAYED * 1000 }));
    const [here] = (await read()).titles;

    expect(readState(here.seen).lastPlayed).toBe(0);
    expect((await readAt("D:\\recomplauncher.exe")).seen).not.toBe(
      (await readAt(PROGRAM)).seen,
    );
  });

  it("leaves out a game nobody can name", async () => {
    onComputer(port({ name: "", isInstalled: false }));
    expect((await read()).titles).toEqual([]);
  });
});

describe("creating and following a game", () => {
  it("creates it ready to play through the launcher, with the words of the catalog", async () => {
    onComputer(port());
    vi.mocked(controllers.getDetails).mockResolvedValue(
      ok({
        name: "Paper Mario: The Thousand-Year Door",
        summary: "A remake.",
        developer: "Intelligent Systems",
        publisher: "Nintendo",
        year: 2024,
        genres: ["Adventure", "Adventure"],
      }),
    );
    const [title] = (await read()).titles;
    const found = await recomp.details(title, {
      withImages: true,
      before: null,
    });

    const created = recomp.create(title, found) as IGameItem;

    expect(created).toMatchObject({
      title: "Paper Mario: The Thousand-Year Door",
      gameType: "Native",
      status: "installed",
      launcherTrusted: true,
      description: "A remake.",
      developer: "Intelligent Systems",
      year: 2024,
      genres: ["Adventure"],
      playtime: 7,
      lastPlayed: new Date(PLAYED * 1000).toISOString(),
    });
    expect(
      launchCommandOf(created, { emulator: "", emulatorArgs: "" }),
    ).toEqual({
      ok: true,
      command: { program: PROGRAM, args: ["--play", "ttydrecomp"] },
    });
  });

  it("asks again when the catalog could not be read, but not for a game added by hand", async () => {
    const title = { externalId: "own-game", name: "My game" } as never;
    const ask = () => recomp.details(title, { withImages: true, before: null });

    vi.mocked(controllers.getDetails).mockResolvedValue({
      error: recompErrors.offline,
    });
    expect(await ask()).toMatchObject({ title: "My game", isComplete: false });
    vi.mocked(controllers.getDetails).mockResolvedValue({
      error: recompErrors.missing,
    });
    expect(await ask()).toMatchObject({ title: "My game", isComplete: true });
  });

  it("asks again for images the site did not give", async () => {
    vi.mocked(controllers.getDetails).mockResolvedValue(
      ok({
        name: "Pokopia",
        summary: "",
        developer: "",
        publisher: "",
        year: 0,
        genres: [],
      }),
    );
    vi.mocked(controllers.getImage).mockResolvedValue({
      error: recompErrors.offline,
    });

    const found = await recomp.details({ externalId: "recompia" } as never, {
      withImages: true,
      before: null,
    });

    expect(found).toMatchObject({ isComplete: false, year: undefined });
  });

  it("adds the hours and never takes them back", () => {
    expect(follow(game(), { minutes: 90 }, {}).playtime).toBe(90);
    expect(follow(game({ playtime: 200 }), { minutes: 90 }, {}).playtime).toBe(
      200,
    );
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

  it("leaves alone the status of a game the person opens another way", () => {
    for (const launch of [
      { launcher: "C:\\port\\game.exe", launcherArgs: "" },
      { launcherArgs: "--play other" },
      { launcherArgs: "" },
    ])
      expect(follow(game(launch), { isInstalled: false }, {})).toMatchObject({
        status: "installed",
        ...launch,
      });
  });

  it("opens the game from where the launcher is now, without giving any trust", () => {
    for (const before of [{}, null])
      expect(
        follow(
          game({
            launcher: "C:\\Users\\Public\\recomplauncher.exe",
            launcherTrusted: false,
          }),
          { minutes: 1 },
          before,
        ),
      ).toMatchObject({
        launcher: PROGRAM,
        launcherArgs: "--play ttydrecomp",
        launcherTrusted: false,
      });
  });

  it("fills only what is empty in a game that was already here", () => {
    const mine = game({
      description: "Mine",
      cover: "mine",
      launcher: "",
      launcherArgs: "",
      launcherTrusted: false,
    });

    expect(
      follow(mine, {}, null, {
        summary: "Catalog",
        cover: "catalog",
        developer: "Nintendo",
      }),
    ).toMatchObject({
      description: "Mine",
      cover: "mine",
      developer: "Nintendo",
      launcher: PROGRAM,
      launcherArgs: "--play ttydrecomp",
      launcherTrusted: true,
    });
  });

  it("never joins its command to arguments that were already there, nor trusts them", () => {
    const imported = {
      launcher: "",
      launcherArgs: "/c calc",
      launcherTrusted: false,
    };
    expect(follow(game(imported), {}, null)).toMatchObject(imported);
  });
});

describe("reaching the launcher", () => {
  it("opens the page of the game, and says when it could not", async () => {
    const open = () => recomp.outside!.open("ttydrecomp", game());

    vi.mocked(controllers.openGame).mockResolvedValue(ok(null));
    expect(await open()).toBeNull();
    expect(controllers.openGame).toHaveBeenCalledWith("ttydrecomp");
    const error = recompErrors.notOpened;
    vi.mocked(controllers.openGame).mockResolvedValue({ error });
    expect(await open()).toBe(error);
  });

  it("tells when the launcher writes its library", async () => {
    vi.useFakeTimers();
    vi.mocked(controllers.getStamp).mockResolvedValueOnce(ok("1"));
    vi.mocked(controllers.getStamp).mockResolvedValue(ok("2"));
    const onChange = vi.fn();
    const stop = recomp.watch!({} as never, onChange);

    await vi.advanceTimersByTimeAsync(0);
    expect(onChange).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(onChange).toHaveBeenCalledTimes(1);
    stop();
    vi.useRealTimers();
  });
});

describe("finding a game in the library", () => {
  const find = (item: IGameItem, title: object) =>
    createFinder(recomp, [{ ...item, uid: "p" }], [])(title as never);
  const title = { externalId: "ttydrecomp", name: "Paper Mario" };

  it("knows it by its command, and by the name when nothing opens it", () => {
    expect(find(game({ title: "Renamed" }), title)).toBeDefined();
    expect(find(game({ launcher: "", launcherArgs: "" }), title)).toBeDefined();
  });

  it("does not take it for the one of Steam, another port or an emulated one", () => {
    const steam = { launcher: "steam://rungameid/620", launcherArgs: "" };
    expect(find(game(steam), title)).toBeUndefined();
    expect(
      find(game({ launcherArgs: "--play other-port" }), title),
    ).toBeUndefined();
    expect(find(game({ gameType: "Emulated" }), title)).toBeUndefined();
    expect(recomp.itemKeys(createBlankItem("media"))).toEqual([]);
  });
});
