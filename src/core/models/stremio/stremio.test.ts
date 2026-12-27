import { invoke } from "@tauri-apps/api/core";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { checkLink, readDetails, readImage, readLibrary } from "./stremio";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

const answer = (value: unknown) => vi.mocked(invoke).mockResolvedValue(value);

beforeEach(() => void vi.mocked(invoke).mockReset());

describe("stremio model", () => {
  it("skips what Vee does not keep, and forgives what is missing", async () => {
    answer([
      { _id: "tt1", type: "series", name: " Dark ", state: {} },
      { _id: "yt1", type: "channel", name: "Channel", state: {} },
      { _id: "tt2", type: "movie", name: "", state: {} },
      null,
      { _id: "tt3", type: "movie", name: "Up", state: { flaggedWatched: 1 } },
    ]);

    expect(await readLibrary()).toMatchObject([
      { _id: "tt1", name: "Dark", removed: false, state: { timeOffset: 0 } },
      { _id: "tt3", state: { flaggedWatched: true } },
    ]);
  });

  it("refuses an answer that is not a library", async () => {
    answer({ error: "?" });
    await expect(readLibrary()).rejects.toThrow();
  });

  it("carries the reason of a failure", async () => {
    vi.mocked(invoke).mockRejectedValue("expired");
    await expect(readLibrary()).rejects.toMatchObject({ reason: "expired" });

    const broken = new Error("command not found");
    vi.mocked(invoke).mockRejectedValue(broken);
    await expect(readLibrary()).rejects.toBe(broken);
  });

  it("waits while nobody confirmed", async () => {
    answer(null);
    expect(await checkLink()).toBeNull();

    answer({ id: "u1", name: "a".repeat(500) });
    expect((await checkLink())?.name).toHaveLength(200);
  });

  it("asks for details and images by title, never by address", async () => {
    answer({ meta: { name: "Dark" }, isComplete: true });
    await expect(readDetails("series", "tt1")).rejects.toThrow();

    answer(new Uint8Array([1, 2]).buffer);
    expect((await readImage("series", "tt1", true)).size).toBe(2);
    expect(invoke).toHaveBeenLastCalledWith("stremio_image", {
      kind: "series",
      id: "tt1",
      isBanner: true,
    });
  });
});
