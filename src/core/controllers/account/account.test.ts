import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/account";
import type { IAccount } from "@/core/models/account";

import { getAccount, saveAccount } from "./account";
import { accountErrors } from "./account.errors";

vi.mock("@/core/models/account", async (importOriginal) => ({
  ...(await importOriginal<typeof models>()),
  getAccount: vi.fn(),
  saveAccount: vi.fn(),
}));

const account: IAccount = {
  username: "operator",
  displayName: "Operator",
  avatar: "",
  mediaColor: "",
  gamesColor: "",
  mcpEnabled: false,
  mcpKey: "",
  emulator: "",
  emulatorArgs: "",
  tmdbToken: "",
  steamGridDbKey: "",
  language: "",
  checkUpdates: true,
};
const failure = new Error("database is locked");

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("account controller", () => {
  it("returns the stored account", async () => {
    vi.mocked(models.getAccount).mockResolvedValue(account);

    expect(await getAccount()).toMatchObject({ payload: account });
  });

  it("reports a missing account on the first run", async () => {
    vi.mocked(models.getAccount).mockResolvedValue(null);

    expect(await getAccount()).toEqual({
      error: accountErrors.accountNotFound,
    });
  });

  it("saves a valid account", async () => {
    vi.mocked(models.saveAccount).mockResolvedValue(account);

    expect(await saveAccount(account)).toMatchObject({ payload: account });
  });

  it("rejects an account without username", async () => {
    expect(await saveAccount({ ...account, username: "" })).toEqual({
      error: accountErrors.accountNotValid,
    });
    expect(models.saveAccount).not.toHaveBeenCalled();
  });

  it("rejects an accent color that is not #rrggbb", async () => {
    expect(
      await saveAccount({ ...account, gamesColor: "red;position:fixed" }),
    ).toEqual({ error: accountErrors.accountNotValid });
    expect(models.saveAccount).not.toHaveBeenCalled();
  });

  it("translates model failures into catalog errors", async () => {
    vi.mocked(models.getAccount).mockRejectedValue(failure);
    vi.mocked(models.saveAccount).mockRejectedValue(failure);

    expect(await getAccount()).toEqual({
      error: accountErrors.accountNotLoaded,
    });
    expect(await saveAccount(account)).toEqual({
      error: accountErrors.accountNotSaved,
    });
  });
});
