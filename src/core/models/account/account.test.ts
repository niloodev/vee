// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createMemoryDatabase,
  readMigrations,
} from "@/core/services/database/testing/memoryDatabase";

import { getAccount, saveAccount } from "./account";
import { accountSchema } from "./account.schemas";
import type { IAccount } from "./account.types";

const state = vi.hoisted(() => ({ database: {} as object }));

vi.mock("@/core/services/database", () => ({
  getDatabase: async () => state.database,
}));

const account = Object.fromEntries(
  Object.keys(accountSchema.shape).map((key) => [key, `a ${key}`]),
) as unknown as IAccount;
account.mcpEnabled = true;
account.checkUpdates = true;
account.staysOpen = true;
account.language = "pt-BR";
account.mediaColor = "#ff8a4c";
account.gamesColor = "#9b5de5";
account.avatar = "data:image/webp;base64,AAAA";

beforeEach(() => {
  state.database = createMemoryDatabase();
});

describe("account model on the real schema", () => {
  it("has no account on the first run", async () => {
    expect(await getAccount()).toBeNull();
  });

  it("stores every field and replaces the only account", async () => {
    await saveAccount(account);
    expect(await getAccount()).toEqual(account);

    const changed = {
      ...account,
      displayName: "Other",
      mcpEnabled: false,
      checkUpdates: false,
      staysOpen: false,
    };
    await saveAccount(changed);
    expect(await getAccount()).toEqual(changed);
  });

  it.each([
    ["looks for updates", "checkUpdates"],
    ["stays open", "staysOpen"],
  ] as const)("%s in an account from before the option", async (_, option) => {
    const migrations = readMigrations();
    const added = migrations.findIndex((sql) => sql.includes(option));
    const database = createMemoryDatabase(migrations.slice(0, added));
    database.sqlite.exec(
      "INSERT INTO account (id, username, displayName) VALUES (1, 'ez', 'Ez')",
    );
    migrations.slice(added).forEach((sql) => database.sqlite.exec(sql));
    state.database = database;

    expect((await getAccount())?.[option]).toBe(true);
  });

  it("follows the system when the stored language is unknown", async () => {
    const unknown = { ...account, language: "es" } as unknown as IAccount;
    await saveAccount(unknown);

    const loaded = await getAccount();

    expect(loaded?.language).toBe("");
    expect(accountSchema.safeParse(loaded).success).toBe(true);
  });

  it("goes back to the default color when the stored one is not #rrggbb", async () => {
    await saveAccount({ ...account, mediaColor: "red;position:fixed" });

    const loaded = await getAccount();

    expect(loaded?.mediaColor).toBe("");
    expect(loaded?.gamesColor).toBe("#9b5de5");
  });

  it("drops a stored avatar that is not an image data URL", async () => {
    await saveAccount({ ...account, avatar: "https://example.com/me.png" });

    expect((await getAccount())?.avatar).toBe("");
  });
});
