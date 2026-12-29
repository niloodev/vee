import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/backup";

import {
  checkBackup,
  copyToBackupFolder,
  createBackup,
  getBackupFolder,
  getStorageInfo,
  listBackups,
  pickBackup,
  pickBackupFolder,
  restoreBackup,
} from "./backup";
import { backupErrors } from "./backup.errors";

vi.mock("@/core/models/backup", () => ({
  checkBackup: vi.fn(),
  copyToBackupFolder: vi.fn(),
  createBackup: vi.fn(),
  forgetBackupFolder: vi.fn(),
  getBackupFolder: vi.fn(),
  getStorageInfo: vi.fn(),
  listBackups: vi.fn(),
  pickBackup: vi.fn(),
  pickBackupFolder: vi.fn(),
  restoreBackup: vi.fn(),
}));

const choice = { place: "folder", name: "vee-PC.db" } as const;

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
    vi.mocked(models.getBackupFolder).mockRejectedValue(new Error("schema"));
    vi.mocked(models.listBackups).mockRejectedValue("no folder");

    expect(await createBackup()).toEqual({
      error: backupErrors.backupNotCreated,
    });
    expect(await getStorageInfo()).toEqual({
      error: backupErrors.storageNotFound,
    });
    expect(await getBackupFolder()).toEqual({
      error: backupErrors.folderNotRead,
    });
    expect(await listBackups()).toEqual({ error: backupErrors.notListed });
  });

  it("keeps the reason the native side gives", async () => {
    vi.mocked(models.copyToBackupFolder)
      .mockRejectedValueOnce("missing")
      .mockRejectedValueOnce("settingsNotRead");
    vi.mocked(models.pickBackupFolder).mockRejectedValue("notSaved");
    vi.mocked(models.checkBackup).mockRejectedValue("newer");
    vi.mocked(models.restoreBackup).mockRejectedValue("notRead");

    expect(await copyToBackupFolder()).toEqual({
      error: backupErrors.folderMissing,
    });
    expect(await pickBackupFolder()).toEqual({
      error: backupErrors.folderNotSaved,
    });
    expect(await copyToBackupFolder()).toEqual({
      error: backupErrors.folderNotRead,
    });
    expect(await checkBackup(choice)).toEqual({ error: backupErrors.newer });
    expect(await restoreBackup(choice)).toEqual({
      error: backupErrors.notRead,
    });
  });

  it("has an answer for a reason it does not know", async () => {
    vi.mocked(models.restoreBackup).mockRejectedValue("something else");

    expect(await restoreBackup(choice)).toEqual({
      error: backupErrors.notReplaced,
    });
  });

  it("does not call giving up on the picker a failure", async () => {
    vi.mocked(models.pickBackup).mockResolvedValue(null);

    expect(await pickBackup()).toMatchObject({ payload: null });
  });
});
