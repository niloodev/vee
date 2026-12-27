import { beforeEach, describe, expect, it, vi } from "vitest";

import { accountErrors, saveAccount } from "@/core/controllers/account";
import type { IAccount } from "@/core/models/account";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";

import { saveCoverKey } from "./saveCoverKey";

vi.mock("@/core/controllers/account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveAccount: vi.fn(),
}));

const createStore = () => {
  const state = {
    account: {
      data: {
        username: "ez",
        displayName: "Ez",
        avatar: "",
        mediaColor: "",
        gamesColor: "",
        tmdbToken: "t",
        steamGridDbKey: "g",
      } as IAccount | null,
    },
    setAccount: (data: IAccount) => {
      state.account = { data };
    },
  };
  return { state, store: { getState: () => state } as unknown as AppStoreApi };
};

beforeEach(() => {
  vi.mocked(saveAccount).mockImplementation(async (data) => ({
    message: "",
    payload: data,
  }));
});

describe("saveCoverKey", () => {
  it("does not bring back a key removed at the same time as another", async () => {
    const { state, store } = createStore();

    await Promise.all([
      saveCoverKey(store, "tmdbToken", ""),
      saveCoverKey(store, "steamGridDbKey", ""),
    ]);

    expect(state.account.data).toMatchObject({
      tmdbToken: "",
      steamGridDbKey: "",
    });
  });

  it("says what went wrong and goes on with the next one", async () => {
    const { state, store } = createStore();
    vi.mocked(saveAccount).mockResolvedValueOnce({
      error: accountErrors.accountNotSaved,
    });

    expect(await saveCoverKey(store, "tmdbToken", "new")).toBe(
      accountErrors.accountNotSaved,
    );
    expect(await saveCoverKey(store, "steamGridDbKey", "new")).toBeNull();
    expect(state.account.data).toMatchObject({
      tmdbToken: "t",
      steamGridDbKey: "new",
    });
  });
});
