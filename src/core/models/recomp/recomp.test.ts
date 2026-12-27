import { invoke } from "@tauri-apps/api/core";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { readDetails, readImage, readLibrary } from "./recomp";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

const answer = (value: unknown) => vi.mocked(invoke).mockResolvedValue(value);
const program = "C:\\Apps\\recomplauncher.exe";
const game = {
  id: "ttydrecomp",
  name: " Paper Mario ",
  project: "TTYDRecomp",
  minutes: 7,
  lastPlayed: 1_798_395_504,
  isInstalled: true,
};

beforeEach(() => void vi.mocked(invoke).mockReset());

describe("recomp model", () => {
  it("tells a computer without the launcher from one without games", async () => {
    answer(null);
    expect(await readLibrary()).toBeNull();
    answer({ program, games: [] });
    expect(await readLibrary()).toEqual({ program, games: [] });
  });

  it("refuses the whole library when one game does not make sense", async () => {
    answer({ program, games: [game] });
    expect((await readLibrary())?.games[0].name).toBe("Paper Mario");

    for (const change of [
      { id: "--quit" },
      { id: "../x" },
      { id: "a b" },
      { minutes: -1 },
      { isInstalled: null },
    ]) {
      answer({ program, games: [game, { ...game, ...change }] });
      await expect(readLibrary()).rejects.toThrow();
    }
  });

  it("carries the reason of a failure, and asks for images by game", async () => {
    vi.mocked(invoke).mockRejectedValue("missing");
    await expect(readDetails("own-game")).rejects.toMatchObject({
      reason: "missing",
    });
    answer({ name: "Paper Mario" });
    await expect(readDetails("ttydrecomp")).rejects.toThrow();

    answer(new Uint8Array([1, 2]).buffer);
    expect((await readImage("ttydrecomp", "cover")).size).toBe(2);
    expect(invoke).toHaveBeenLastCalledWith("recomp_image", {
      id: "ttydrecomp",
      shape: "cover",
    });
  });
});
