import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/backup";

import { createBackup, getStorageInfo } from "./backup";
import { backupErrors } from "./backup.errors";

vi.mock("@/core/models/backup", () => ({
  createBackup: vi.fn(),
  getStorageInfo: vi.fn(),
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("backup controller", () => {
  it("returns the path of the backup", async () => {
    vi.mocked(models.createBackup).mockResolvedValue("C:\\vee.db");

    expect(await createBackup()).toMatchObject({ payload: "C:\\vee.db" });
  });

  it("translates failures into catalog errors", async () => {
    vi.mocked(models.createBackup).mockRejectedValue(new Error("disk full"));
    vi.mocked(models.getStorageInfo).mockRejectedValue("no folder");

    expect(await createBackup()).toEqual({
      error: backupErrors.backupNotCreated,
    });
    expect(await getStorageInfo()).toEqual({
      error: backupErrors.storageNotFound,
    });
  });
});
