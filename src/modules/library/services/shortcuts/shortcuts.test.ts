import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controller from "@/core/controllers/shortcuts";
import type { IGameItem, IItem } from "@/core/models/items";
import { ICON_SIZES } from "@/core/models/shortcuts";
import { createBlankItem } from "@/modules/library/rules";
import { drawSquares } from "@/shared/utils";

import {
  forgetGame,
  pinShortcut,
  switchShortcut,
  syncShortcuts,
  watchPlayRequests,
} from "./shortcuts";

vi.mock("@/core/controllers/shortcuts", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createShortcut: vi.fn(),
  forgetShortcuts: vi.fn(),
  getShortcutGames: vi.fn(),
  getShortcutPlaces: vi.fn(),
  listenPlayRequests: vi.fn(),
  pinToTaskbar: vi.fn(),
  refreshShortcuts: vi.fn(),
  removeShortcut: vi.fn(),
  takePlayRequest: vi.fn(),
}));
vi.mock("@/shared/utils", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  drawSquares: vi.fn(),
}));

const places = { desktop: false, startMenu: true, taskbar: false };
const done = <T>(payload: T) => ({ message: "", payload });
const failed = { error: controller.shortcutErrors.notSaved };

const gameOf = (uid: string, change: Partial<IGameItem> = {}) =>
  ({
    ...createBlankItem("games"),
    uid,
    title: `Game ${uid}`,
    launcher: "C:\\game.exe",
    ...change,
  }) as IGameItem;

const refreshed = () =>
  vi
    .mocked(controller.refreshShortcuts)
    .mock.calls.map(([{ uid, title }]) => `${uid}: ${title}`);

beforeEach(() => {
  vi.mocked(drawSquares).mockReset().mockResolvedValue(["png"]);
  vi.mocked(controller.createShortcut)
    .mockReset()
    .mockResolvedValue(done(places));
  vi.mocked(controller.getShortcutPlaces)
    .mockReset()
    .mockResolvedValue(done(places));
  vi.mocked(controller.getShortcutGames)
    .mockReset()
    .mockResolvedValue(done(["a", "b"]));
  vi.mocked(controller.refreshShortcuts)
    .mockReset()
    .mockResolvedValue(done(null));
  vi.mocked(controller.forgetShortcuts)
    .mockReset()
    .mockResolvedValue(done(null));
  vi.mocked(controller.pinToTaskbar).mockReset();
  vi.mocked(controller.takePlayRequest).mockReset();
  vi.mocked(controller.listenPlayRequests).mockReset();
});

describe("the picture of a shortcut", () => {
  const iconsOf = async (change: Partial<IGameItem>) => {
    await switchShortcut(gameOf("a", change), "desktop", true);
    return vi.mocked(controller.createShortcut).mock.lastCall?.[1].icons;
  };

  it("is the icon of the game, whole", async () => {
    expect(await iconsOf({ icon: "icon", cover: "cover" })).toEqual(["png"]);
    expect(drawSquares).toHaveBeenCalledWith("icon", ICON_SIZES, false);
  });

  it("is the cover cut in the middle when there is no icon", async () => {
    await iconsOf({ icon: "", cover: "cover" });
    expect(drawSquares).toHaveBeenCalledWith("cover", ICON_SIZES, true);
  });

  it("is left to Vee without a picture, or with one that does not open", async () => {
    expect(await iconsOf({ icon: "", cover: "" })).toEqual([]);
    expect(drawSquares).not.toHaveBeenCalled();

    vi.mocked(drawSquares).mockRejectedValue(new Error("broken"));
    expect(await iconsOf({ icon: "broken" })).toEqual([]);
  });
});

describe("pinShortcut", () => {
  it("puts the shortcut in the Start menu before asking Windows", async () => {
    vi.mocked(controller.pinToTaskbar).mockResolvedValue(done("yes" as const));

    expect(await pinShortcut(gameOf("a"))).toEqual({
      ok: true,
      pinned: "yes",
      places,
    });
    expect(controller.createShortcut).toHaveBeenCalledWith(
      "startMenu",
      expect.objectContaining({ uid: "a" }),
    );
  });

  it("does not ask when the shortcut could not be created", async () => {
    vi.mocked(controller.createShortcut).mockResolvedValue(failed);

    expect(await pinShortcut(gameOf("a"))).toEqual({
      ok: false,
      error: failed.error,
    });
    expect(controller.pinToTaskbar).not.toHaveBeenCalled();
  });

  it("still says where the shortcut is when Windows cannot be asked", async () => {
    vi.mocked(controller.pinToTaskbar).mockResolvedValue(failed);

    expect(await pinShortcut(gameOf("a"))).toEqual({
      ok: true,
      pinned: "unavailable",
      places,
    });
  });
});

describe("syncShortcuts", () => {
  const library: IItem[] = [gameOf("a"), gameOf("b"), gameOf("c")];

  it("looks at every shortcut when the library opens", async () => {
    await syncShortcuts(library, null);
    expect(refreshed()).toEqual(["a: Game a", "b: Game b"]);
  });

  it("then takes only the title or the picture that changed", async () => {
    const renamed = gameOf("a", { title: "New name" });
    const played = gameOf("b", { playtime: 90 });
    await syncShortcuts([renamed, played, library[2]], library);

    expect(refreshed()).toEqual(["a: New name"]);
  });

  it("does not call Windows when nothing it shows has changed", async () => {
    await syncShortcuts(
      [gameOf("a", { playtime: 5 }), ...library.slice(1)],
      [...library],
    );
    expect(controller.getShortcutGames).not.toHaveBeenCalled();
  });

  it.each([1, 3])(
    "keeps them when a library of %i games is cleared",
    async (size) => {
      await syncShortcuts([], library.slice(0, size));
      expect(controller.forgetShortcuts).not.toHaveBeenCalled();
    },
  );
});

describe("forgetGame", () => {
  it("removes the shortcuts of a deleted game", async () => {
    expect(await forgetGame(gameOf("b"))).toEqual({ ok: true });
    expect(controller.forgetShortcuts).toHaveBeenCalledExactlyOnceWith("b");
  });

  it("says when Windows did not let one go", async () => {
    const { notRemoved } = controller.shortcutErrors;
    vi.mocked(controller.forgetShortcuts).mockResolvedValue({
      error: notRemoved,
    });
    expect(await forgetGame(gameOf("b"))).toEqual({
      ok: false,
      error: notRemoved,
    });
  });
});

describe("watchPlayRequests", () => {
  const listen = () => {
    const stop = vi.fn();
    vi.mocked(controller.listenPlayRequests).mockResolvedValue(done(stop));
    return stop;
  };

  it("hands over the request that opened Vee and the next ones", async () => {
    listen();
    vi.mocked(controller.takePlayRequest)
      .mockResolvedValueOnce(done("a"))
      .mockResolvedValueOnce(done("b"))
      .mockResolvedValue(done(null));
    const onRequest = vi.fn();
    watchPlayRequests(onRequest);

    await vi.waitFor(() => expect(onRequest).toHaveBeenCalledWith("a"));
    vi.mocked(controller.listenPlayRequests).mock.lastCall?.[0]();
    await vi.waitFor(() => expect(onRequest).toHaveBeenCalledWith("b"));
    vi.mocked(controller.listenPlayRequests).mock.lastCall?.[0]();
    await vi.waitFor(() =>
      expect(controller.takePlayRequest).toHaveBeenCalledTimes(3),
    );
    expect(onRequest).toHaveBeenCalledTimes(2);
  });

  it("leaves the request for the next screen when it stops too early", async () => {
    const stop = listen();
    watchPlayRequests(vi.fn())();

    await vi.waitFor(() => expect(stop).toHaveBeenCalled());
    expect(controller.takePlayRequest).not.toHaveBeenCalled();
  });
});
