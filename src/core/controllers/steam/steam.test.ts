import { beforeEach, describe, expect, it, vi } from "vitest";

import { RemoteError } from "@/core/models/remote";
import * as models from "@/core/models/steam";

import { checkKey, getLibrary, logIn, openGame, openKeyPage } from "./steam";
import { steamErrors } from "./steam.errors";

vi.mock("@/core/models/steam", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  logIn: vi.fn(),
  readLibrary: vi.fn(),
  openGame: vi.fn(),
  checkKey: vi.fn(),
  openKeyPage: vi.fn(),
}));

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));

describe("steam controller", () => {
  it("hands over what the model read", async () => {
    vi.mocked(models.readLibrary).mockResolvedValue([]);
    vi.mocked(models.logIn).mockResolvedValue(null);

    expect(await getLibrary("1")).toMatchObject({ payload: [] });
    expect(await logIn()).toMatchObject({ payload: null });
  });

  it("tells each failure apart, and takes nonsense as no answer", async () => {
    for (const reason of ["expired", "offline", "missing"] as const) {
      vi.mocked(models.readLibrary).mockRejectedValue(new RemoteError(reason));
      expect(await getLibrary("1")).toEqual({ error: steamErrors[reason] });
    }
    vi.mocked(models.readLibrary).mockRejectedValue(new Error("bad answer"));
    expect(await getLibrary("1")).toEqual({ error: steamErrors.offline });
  });

  it("tells a refused key from one of another account", async () => {
    for (const [reason, error] of [
      ["expired", steamErrors.keyRefused],
      ["missing", steamErrors.keyOfOther],
      ["offline", steamErrors.offline],
    ] as const) {
      vi.mocked(models.checkKey).mockRejectedValue(new RemoteError(reason));
      expect(await checkKey("1", "key")).toEqual({ error });
    }
    vi.mocked(models.openKeyPage).mockRejectedValue(null);
    expect(await openKeyPage()).toEqual({
      error: steamErrors.browserNotOpened,
    });
  });

  it("says it could not open, whatever the reason", async () => {
    vi.mocked(models.openGame).mockRejectedValue(new RemoteError("missing"));
    expect(await openGame("1")).toEqual({ error: steamErrors.notOpened });
  });
});
