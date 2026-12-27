import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/recomp";
import { RemoteError } from "@/core/models/remote";

import { getDetails, getLibrary, openGame } from "./recomp";
import { recompErrors } from "./recomp.errors";

vi.mock("@/core/models/recomp", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readLibrary: vi.fn(),
  readDetails: vi.fn(),
  openGame: vi.fn(),
}));

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));

describe("recomp controller", () => {
  it("hands over what the model read", async () => {
    vi.mocked(models.readLibrary).mockResolvedValue(null);
    expect(await getLibrary()).toMatchObject({ payload: null });
  });

  it("tells a game the catalog does not have from a file that could not be read", async () => {
    vi.mocked(models.readDetails).mockRejectedValue(new RemoteError("missing"));
    expect(await getDetails("own-game")).toEqual({
      error: recompErrors.missing,
    });
    for (const failure of [new RemoteError("offline"), new Error("shape")]) {
      vi.mocked(models.readLibrary).mockRejectedValue(failure);
      expect(await getLibrary()).toEqual({ error: recompErrors.offline });
    }
  });

  it("says it could not open, whatever the reason", async () => {
    vi.mocked(models.openGame).mockRejectedValue(new RemoteError("missing"));
    expect(await openGame("x")).toEqual({ error: recompErrors.notOpened });
  });
});
