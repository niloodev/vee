import { invoke } from "@tauri-apps/api/core";
import Database from "@tauri-apps/plugin-sql";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DATABASE_NAME } from "./database.constants";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/plugin-sql", () => ({ default: { load: vi.fn() } }));

const fakeDatabase = () => {
  const close = vi.fn(async () => true);
  return { database: { close } as unknown as Database, close };
};

/** The connection lives in the module, so each test starts with a new one. */
const freshModule = async () => {
  vi.resetModules();
  return import("./database");
};

beforeEach(() => {
  vi.mocked(invoke).mockReset();
  vi.mocked(Database.load).mockReset();
});

describe("getDatabase", () => {
  it("stays closed while the backup fails, then connects once", async () => {
    const { getDatabase } = await freshModule();
    const { database } = fakeDatabase();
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

describe("replaceDatabase", () => {
  it("closes before the work, and stays closed after it until the window loads again", async () => {
    const { getDatabase, replaceDatabase } = await freshModule();
    const before = fakeDatabase();
    vi.mocked(Database.load).mockResolvedValue(before.database);
    await getDatabase();

    let finish = () => {};
    const done = replaceDatabase(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    const late = vi.fn();
    void getDatabase().then(late, late);
    await vi.waitFor(() =>
      expect(before.close).toHaveBeenCalledWith(DATABASE_NAME),
    );

    finish();
    await done;
    void getDatabase().then(late, late);
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(late).not.toHaveBeenCalled();
    expect(Database.load).toHaveBeenCalledTimes(1);
  });

  it("opens again when the work fails", async () => {
    const { getDatabase, replaceDatabase } = await freshModule();
    const { database } = fakeDatabase();
    vi.mocked(Database.load).mockResolvedValue(database);
    await getDatabase();

    await expect(
      replaceDatabase(() => Promise.reject(new Error("in use"))),
    ).rejects.toThrow("in use");

    expect(await getDatabase()).toBe(database);
    expect(Database.load).toHaveBeenCalledTimes(2);
  });

  it("works over a library that does not open", async () => {
    const { getDatabase, replaceDatabase } = await freshModule();
    vi.mocked(Database.load).mockRejectedValueOnce(new Error("broken"));
    const opening = getDatabase();
    const work = vi.fn(async () => "done");
    vi.mocked(Database.load).mockResolvedValue(fakeDatabase().database);

    const done = replaceDatabase(work);

    await expect(opening).rejects.toThrow("broken");
    expect(await done).toBe("done");
  });
});
