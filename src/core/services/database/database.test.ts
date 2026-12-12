import { invoke } from "@tauri-apps/api/core";
import Database from "@tauri-apps/plugin-sql";
import { describe, expect, it, vi } from "vitest";

import { getDatabase } from "./database";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/plugin-sql", () => ({ default: { load: vi.fn() } }));

describe("getDatabase", () => {
  it("stays closed while the backup fails, then connects once", async () => {
    const database = {} as Database;
    vi.mocked(Database.load).mockResolvedValue(database);
    vi.mocked(invoke).mockRejectedValueOnce("disk full");

    await expect(getDatabase()).rejects.toBe("disk full");
    expect(Database.load).not.toHaveBeenCalled();

    expect(await Promise.all([getDatabase(), getDatabase()])).toEqual([
      database,
      database,
    ]);
    expect(Database.load).toHaveBeenCalledTimes(1);
  });
});
