import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/updates";

import {
  downloadUpdate,
  findUpdate,
  getAppRelease,
  installUpdate,
  openReleases,
} from "./updates";
import { updateErrors } from "./updates.errors";

vi.mock("@/core/models/updates", async (importOriginal) => ({
  ...(await importOriginal<typeof models>()),
  getAppRelease: vi.fn(),
  findUpdate: vi.fn(),
  downloadUpdate: vi.fn(),
  installUpdate: vi.fn(),
  openReleases: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("updates controller", () => {
  it("returns the newer version, or null when there is none", async () => {
    vi.mocked(models.findUpdate).mockResolvedValueOnce({ version: "1.5.0" });
    expect(await findUpdate()).toMatchObject({
      payload: { version: "1.5.0", notes: "" },
    });

    vi.mocked(models.findUpdate).mockResolvedValueOnce(null);
    expect(await findUpdate()).toMatchObject({ payload: null });
  });

  it("refuses an answer with a version that is not one", async () => {
    vi.mocked(models.findUpdate).mockResolvedValue({ version: "soon" });

    expect(await findUpdate()).toEqual({ error: updateErrors.notChecked });
  });

  it("tells a file with a bad signature from a broken download", async () => {
    for (const reason of [
      "The signature verification failed",
      "The update was signed for version 1.3.0 but the update endpoint announced version 1.5.0.",
      "The update signature does not specify the version it was signed for",
      "Invalid encoding in minisign data",
    ]) {
      vi.mocked(models.downloadUpdate).mockRejectedValueOnce(reason);
      expect(await downloadUpdate("1.5.0", () => {})).toEqual({
        error: updateErrors.notTrusted,
      });
    }

    for (const reason of [
      "Download request failed with status: 404 Not Found",
      "error sending request for url (https://example.com/vee.exe?X-Amz-Signature=1&SignedHeaders=host)",
    ]) {
      vi.mocked(models.downloadUpdate).mockRejectedValueOnce(reason);
      expect(await downloadUpdate("1.5.0", () => {})).toEqual({
        error: updateErrors.notDownloaded,
      });
    }
  });

  it("translates every other failure into the catalog", async () => {
    const failure = new Error("offline");
    vi.mocked(models.getAppRelease).mockRejectedValue(failure);
    vi.mocked(models.findUpdate).mockRejectedValue(failure);
    vi.mocked(models.installUpdate).mockRejectedValue(failure);
    vi.mocked(models.openReleases).mockRejectedValue(failure);

    expect(await getAppRelease()).toEqual({
      error: updateErrors.releaseNotRead,
    });
    expect(await findUpdate()).toEqual({ error: updateErrors.notChecked });
    expect(await installUpdate()).toEqual({ error: updateErrors.notInstalled });
    expect(await openReleases()).toEqual({ error: updateErrors.pageNotOpened });
  });
});
