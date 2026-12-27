import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/covers";

import { checkKey, openKeyPage } from "./covers";
import { coverErrors } from "./covers.errors";

vi.mock("@/core/models/covers", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  checkKey: vi.fn(),
  openKeyPage: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(models.checkKey).mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("keys of the cover sources", () => {
  it("says when the key works", async () => {
    expect(await checkKey("tmdb", "a.long.token")).toMatchObject({
      payload: null,
    });
    expect(models.checkKey).toHaveBeenCalledWith("tmdb", "a.long.token");
  });

  it("tells the short key of TMDB apart without asking anyone", async () => {
    const short = "0123456789abcdef0123456789abcdef";

    expect(await checkKey("tmdb", short)).toEqual({
      error: coverErrors.shortTmdbKey,
    });
    expect(models.checkKey).not.toHaveBeenCalled();
    expect(await checkKey("steamGridDb", short)).toMatchObject({
      payload: null,
    });
  });

  it("keeps to itself what does not look like a key", async () => {
    for (const [source, text] of [
      ["tmdb", "my password"],
      ["tmdb", "a.b"],
      ["steamGridDb", "a.long.token"],
      ["steamGridDb", "hunter2"],
      ["steamGridDb", "0123456789\nabcdef0123"],
    ] as const)
      expect(await checkKey(source, text)).toEqual({
        error: coverErrors.notAKey,
      });
    expect(models.checkKey).not.toHaveBeenCalled();
  });

  it("does not blame the key when the site is the one not answering", async () => {
    for (const [reason, error] of [
      ["invalidKey", coverErrors.keyRefused],
      ["tooMany", coverErrors.tooMany],
      ["failed", coverErrors.keyNotChecked],
    ] as const) {
      vi.mocked(models.checkKey).mockRejectedValue(
        new models.CoverError(reason),
      );
      expect(await checkKey("tmdb", "a.long.token")).toEqual({ error });
    }
  });

  it("says when the browser does not open", async () => {
    vi.mocked(models.openKeyPage).mockRejectedValue(null);

    expect(await openKeyPage("tmdb")).toEqual({
      error: coverErrors.browserNotOpened,
    });
  });
});
