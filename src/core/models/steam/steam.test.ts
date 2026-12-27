import { invoke } from "@tauri-apps/api/core";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  checkKey,
  logIn,
  openKeyPage,
  readAccounts,
  readDetails,
  readImage,
  readLibrary,
  readLocalGames,
  saveKey,
} from "./steam";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

const answer = (value: unknown) => vi.mocked(invoke).mockResolvedValue(value);
const id = "76561197960265729";

beforeEach(() => void vi.mocked(invoke).mockReset());

describe("steam model", () => {
  it("skips a game that does not make sense, instead of the whole library", async () => {
    answer([
      { id: "620", name: " Portal 2 ", minutes: 5, lastPlayed: 0 },
      { id: "../x", name: "Bad", minutes: 5, lastPlayed: 0 },
      { id: "1", name: "Negative", minutes: -5, lastPlayed: 0 },
      null,
    ]);

    expect(await readLibrary(id)).toEqual([
      { id: "620", name: "Portal 2", minutes: 5, lastPlayed: 0 },
    ]);
  });

  it("tells a computer without Steam from one without games", async () => {
    answer(null);
    expect(await readLocalGames(id)).toBeNull();
    answer([]);
    expect(await readLocalGames(id)).toEqual([]);
  });

  it("refuses accounts that are not of Steam", async () => {
    answer([
      { id, name: "Ana" },
      { id: "../1", name: "Bad" },
    ]);
    expect(await readAccounts()).toEqual([{ id, name: "Ana" }]);

    answer({ id: "1", name: "Bad" });
    await expect(logIn()).rejects.toThrow();
    answer(null);
    expect(await logIn()).toBeNull();
  });

  it("carries the reason of a failure, and asks for images by game", async () => {
    vi.mocked(invoke).mockRejectedValue("expired");
    await expect(readLibrary(id)).rejects.toMatchObject({ reason: "expired" });
    answer({ name: "Portal 2" });
    await expect(readDetails("620", "english")).rejects.toThrow();

    answer(new Uint8Array([1, 2]).buffer);
    expect((await readImage("620", "cover")).size).toBe(2);
    expect(invoke).toHaveBeenLastCalledWith("steam_image", {
      id: "620",
      shape: "cover",
    });
  });

  it("hands the key only to the commands that test and keep it", async () => {
    answer(null);
    await checkKey(id, "k");
    await saveKey("k");
    await openKeyPage();

    expect(vi.mocked(invoke).mock.calls).toEqual([
      ["steam_check_key", { account: id, key: "k" }],
      ["steam_save_key", { key: "k" }],
      ["open_key_page", { page: "steam" }],
    ]);
  });
});
