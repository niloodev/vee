import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createItem,
  getItem,
  getItems,
  updateItem,
} from "@/core/controllers/items";
import { addProgress, getMonthMinutes } from "@/core/controllers/progress";
import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import { message } from "@/shared/i18n";

import { runTool, toDefinitions } from "./tools";

vi.mock("@/core/controllers/items", () => ({
  createItem: vi.fn(),
  getItem: vi.fn(),
  getItems: vi.fn(),
  updateItem: vi.fn(),
}));
vi.mock("@/core/controllers/progress", () => ({
  addProgress: vi.fn(),
  getMonthMinutes: vi.fn(),
}));

const series = {
  ...itemsSeed[0],
  id: 1,
  uid: "series",
  notes: "mine",
} as IMediaItem;
const game = {
  ...itemsSeed.at(-1),
  id: 2,
  uid: "game",
  platform: "Dreamcast",
  status: "installed",
  launcher: "D:\\game.exe",
  launcherTrusted: true,
} as IGameItem;
const actions = { upsertItem: vi.fn(), setMonthMinutes: vi.fn() };
const run = (name: string, input: unknown = {}) =>
  runTool(name, input, actions);
const echo = async (item: IItem) => ({ message: "", payload: item });
const stored = () => vi.mocked(updateItem).mock.calls.at(-1)?.[0];

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(getItems).mockResolvedValue({
    message: "",
    payload: [game, series],
  });
  let library: IItem[] = [game, series];
  vi.mocked(getItem).mockImplementation(async (id) => ({
    message: "",
    payload: library.find((item) => item.id === id)!,
  }));
  vi.mocked(createItem).mockImplementation((item) =>
    echo({ ...item, id: 3, uid: "new" }),
  );
  vi.mocked(updateItem).mockImplementation(async (next) => {
    library = library.map((item) => (item.id === next.id ? next : item));
    return echo(next);
  });
  vi.mocked(addProgress).mockImplementation(async (entry) => ({
    message: "",
    payload: entry,
  }));
  vi.mocked(getMonthMinutes).mockResolvedValue({ message: "", payload: 0 });
});

describe("tool definitions", () => {
  it("offers no way to delete or to set how a game runs", () => {
    const text = JSON.stringify(toDefinitions());

    expect(toDefinitions().map((tool) => tool.name)).toEqual([
      "search_library",
      "get_item",
      "add_title",
      "add_game",
      "update_title",
      "update_game",
      "log_progress",
    ]);
    expect(text).not.toMatch(
      /"(launcher|emulator|launcherArgs|cover|banner|icon)"/,
    );
  });

  it("describes every input as a closed object", () => {
    for (const { inputSchema } of toDefinitions())
      expect(inputSchema).toMatchObject({
        type: "object",
        additionalProperties: false,
      });
  });
});

describe("reading", () => {
  it("filters and pages the library", async () => {
    expect(await run("search_library", { domain: "games" })).toMatchObject({
      result: { total: 1, items: [{ uid: "game" }] },
    });
    expect(await run("search_library", { query: "SCI-FI" })).toMatchObject({
      result: { total: 1, items: [{ uid: "series" }] },
    });
    expect(await run("search_library", { query: "dreamcast" })).toMatchObject({
      result: { total: 1, items: [{ uid: "game" }] },
    });
    expect(await run("search_library", { limit: 1, offset: 1 })).toMatchObject({
      result: { total: 2, items: [{ uid: "series" }] },
    });
  });

  it("returns an item without what runs it", async () => {
    const answer = await run("get_item", { uid: "game" });

    expect(answer).toMatchObject({ result: { uid: "game" } });
    expect(JSON.stringify(answer)).not.toContain("game.exe");
  });

  it("explains an unknown uid and an unknown tool", async () => {
    expect(await run("get_item", { uid: "x" })).toEqual({
      error: "There is no item with this uid",
    });
    expect(await run("delete_item")).toEqual({ error: "Unknown tool" });
  });
});

describe("writing", () => {
  it("adds a title with the defaults of the app", async () => {
    expect(
      await run("add_title", { title: "Arrival", type: "Film", total: 116 }),
    ).toMatchObject({ result: { uid: "new", title: "Arrival" } });
    expect(createItem).toHaveBeenCalledWith(
      expect.objectContaining({ status: "backlog", unit: "min", rating: 0 }),
    );
    expect(actions.upsertItem).toHaveBeenCalled();
  });

  it.each([
    ["add_game", { title: "A", launcher: "C:\\x.exe" }],
    ["update_game", { uid: "game", launcher: "C:\\x.exe" }],
    ["update_game", { uid: "game", launcherTrusted: true }],
    ["update_title", { uid: "series", id: 9 }],
    ["add_title", { title: " ", type: "Film" }],
    ["update_title", { uid: "series", rating: 9 }],
    ["update_title", { uid: "series", rating: 3.3 }],
  ])("refuses %s with %o", async (name, input) => {
    expect(await run(name, input)).toEqual({
      error: expect.stringContaining("Invalid input"),
    });
    expect(createItem).not.toHaveBeenCalled();
    expect(updateItem).not.toHaveBeenCalled();
  });

  it("changes only the fields that were sent", async () => {
    await run("update_title", { uid: "series", rating: 2.5 });

    expect(stored()).toEqual({ ...series, rating: 2.5 });
  });

  it("applies the status rules of the app", async () => {
    await run("update_title", { uid: "series", status: "archived" });
    expect(stored()).toMatchObject({
      status: "archived",
      prevStatus: series.status,
    });

    await run("update_game", { uid: "game", status: "archived" });
    expect(stored()).toMatchObject({
      status: "archived",
      launcher: game.launcher,
    });
  });

  it("answers errors in English, whatever the language of the interface", async () => {
    vi.mocked(updateItem).mockResolvedValueOnce({
      error: message("Not saved", "Não salvo"),
    });

    expect(await run("update_title", { uid: "series", rating: 1 })).toEqual({
      error: "Not saved",
    });
  });

  it("does not mix the two domains", async () => {
    expect(await run("update_title", { uid: "game", rating: 1 })).toEqual({
      error: "This item belongs to games",
    });
  });
});

describe("log_progress", () => {
  it("loses nothing when the client sends several at once", async () => {
    await Promise.all([
      run("log_progress", { uid: "series", episodes: 1 }),
      run("log_progress", { uid: "series", episodes: 1 }),
      run("update_title", { uid: "series", rating: 1 }),
    ]);

    expect(stored()).toMatchObject({ value: series.value + 2, rating: 1 });
  });

  it("moves the progress and records the minutes", async () => {
    expect(
      await run("log_progress", { uid: "series", episodes: 1 }),
    ).toMatchObject({ result: { value: series.value + 1, epMinute: 0 } });
    expect(addProgress).toHaveBeenCalledWith({
      itemUid: "series",
      minutes: series.epDuration - series.epMinute,
    });
  });

  it.each([
    ["nothing to log", { uid: "series" }, "either episodes or minutes"],
    ["both", { uid: "series", episodes: 1, minutes: 1 }, "either"],
    ["a game", { uid: "game", minutes: 1 }, "not games"],
  ])("refuses %s", async (_name, input, reason) => {
    expect(await run("log_progress", input)).toEqual({
      error: expect.stringContaining(reason),
    });
  });
});
