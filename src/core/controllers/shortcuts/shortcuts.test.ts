import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/shortcuts";

import {
  createShortcut,
  getShortcutPlaces,
  listenPlayRequests,
  pinToTaskbar,
  refreshShortcuts,
  removeShortcut,
} from "./shortcuts";
import { shortcutErrors } from "./shortcuts.errors";

vi.mock("@/core/models/shortcuts", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createShortcut: vi.fn(),
  getShortcutPlaces: vi.fn(),
  listenPlayRequests: vi.fn(),
  pinToTaskbar: vi.fn(),
  refreshShortcuts: vi.fn(),
  removeShortcut: vi.fn(),
}));

const game = { uid: "one", title: "Alpha", icons: [] };
const places = { desktop: true, startMenu: false, taskbar: false };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("shortcuts controller", () => {
  it("creates a shortcut and says where the game has one", async () => {
    vi.mocked(models.createShortcut).mockResolvedValue(places);

    expect(await createShortcut("desktop", game)).toMatchObject({
      payload: places,
    });
    expect(models.createShortcut).toHaveBeenCalledWith("desktop", game);
  });

  it.each([
    ["without a title", { ...game, title: "" }],
    ["without a key", { ...game, uid: "" }],
    ["with a key too long for Windows", { ...game, uid: "x".repeat(65) }],
  ])("refuses a game %s before calling Windows", async (_name, wrong) => {
    const refused = { error: shortcutErrors.unsupported };

    expect(await createShortcut("desktop", wrong)).toEqual(refused);
    expect(await refreshShortcuts(wrong)).toEqual(refused);
    expect(models.createShortcut).not.toHaveBeenCalled();
    expect(models.refreshShortcuts).not.toHaveBeenCalled();
  });

  it.each([
    ["unsupported", shortcutErrors.unsupported],
    ["notSaved", shortcutErrors.notSaved],
    [new Error("ipc"), shortcutErrors.notSaved],
  ])("explains the native error %s", async (reason, error) => {
    vi.mocked(models.createShortcut).mockRejectedValue(reason);

    expect(await createShortcut("desktop", game)).toEqual({ error });
  });

  it("has an answer of its own for each action that fails", async () => {
    const failure = new Error("ipc");
    vi.mocked(models.getShortcutPlaces).mockRejectedValue(failure);
    vi.mocked(models.removeShortcut).mockRejectedValue(failure);
    vi.mocked(models.pinToTaskbar).mockRejectedValue(failure);
    vi.mocked(models.listenPlayRequests).mockRejectedValue(failure);

    expect(await getShortcutPlaces("one")).toEqual({
      error: shortcutErrors.notRead,
    });
    expect(await removeShortcut("desktop", "one")).toEqual({
      error: shortcutErrors.notRemoved,
    });
    expect(await pinToTaskbar("one")).toEqual({
      error: shortcutErrors.notSaved,
    });
    expect(await listenPlayRequests(() => {})).toEqual({
      error: shortcutErrors.notRead,
    });
  });
});
