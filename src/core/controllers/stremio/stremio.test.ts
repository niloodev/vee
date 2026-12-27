import { beforeEach, describe, expect, it, vi } from "vitest";

import { RemoteError } from "@/core/models/remote";
import * as models from "@/core/models/stremio";

import { getLibrary, openTitle, startLink } from "./stremio";
import { stremioErrors } from "./stremio.errors";

vi.mock("@/core/models/stremio", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  startLink: vi.fn(),
  readLibrary: vi.fn(),
  openTitle: vi.fn(),
}));

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));

describe("stremio controller", () => {
  it("hands over what the model read", async () => {
    vi.mocked(models.readLibrary).mockResolvedValue([]);
    vi.mocked(models.startLink).mockResolvedValue();

    expect(await getLibrary()).toMatchObject({ payload: [] });
    expect(await startLink()).toMatchObject({ payload: null });
  });

  it("tells each failure apart, and takes nonsense as no answer", async () => {
    for (const reason of ["expired", "offline", "missing"] as const) {
      vi.mocked(models.readLibrary).mockRejectedValue(new RemoteError(reason));
      expect(await getLibrary()).toEqual({ error: stremioErrors[reason] });
    }
    vi.mocked(models.readLibrary).mockRejectedValue(new Error("bad answer"));
    expect(await getLibrary()).toEqual({ error: stremioErrors.offline });
  });

  it("says it could not open, whatever the reason", async () => {
    vi.mocked(models.openTitle).mockRejectedValue(new RemoteError("offline"));
    expect(await openTitle("movie", "tt1")).toEqual({
      error: stremioErrors.notOpened,
    });
  });
});
