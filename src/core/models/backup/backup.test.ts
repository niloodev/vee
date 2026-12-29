import { invoke } from "@tauri-apps/api/core";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { replaceDatabase } from "@/core/services/database";

import { restoreBackup } from "./backup";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@/core/services/database", () => ({ replaceDatabase: vi.fn() }));

const choice = { place: "folder", name: "vee-PC.db" } as const;

beforeEach(() => vi.resetAllMocks());

describe("restoreBackup", () => {
  it("only touches the file of the library while the database is closed", async () => {
    let work: () => Promise<unknown> = async () => null;
    vi.mocked(replaceDatabase).mockImplementation(async (asked) => {
      work = asked;
      return undefined as never;
    });

    await restoreBackup(choice);
    expect(invoke).not.toHaveBeenCalled();

    await work();
    expect(invoke).toHaveBeenCalledExactlyOnceWith("restore_backup", choice);
  });
});
