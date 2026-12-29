import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { saveAccount } from "@/core/controllers/account";
import { createItem, getItems } from "@/core/controllers/items";
import type { IAccount } from "@/core/models/account";
import { itemsSeed } from "@/core/models/items";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import type { AppStore } from "@/modules/shell/store/appSlice";
import { untranslated } from "@/shared/i18n";

import { AccountGate } from "./AccountGate";

vi.mock("@/core/controllers/account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveAccount: vi.fn(),
}));

vi.mock("@/core/controllers/backup", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getBackupFolder: async () => ({ message: "", payload: null }),
  listBackups: async () => ({ message: "", payload: [] }),
}));

vi.mock("@/core/controllers/items", () => ({
  createItem: vi.fn(),
  getItems: vi.fn(),
}));

const account: IAccount = {
  username: "ez",
  displayName: "Ez",
  avatar: "data:image/png;base64,AAAA",
  mediaColor: "#e16bd0",
  gamesColor: "#a06bff",
  mcpEnabled: true,
  mcpKey: "vee_sk_saved",
  tmdbToken: "",
  steamGridDbKey: "",
  language: "",
  checkUpdates: true,
  staysOpen: true,
};

function LoadedGate({ run }: { run: (app: AppStore) => void }) {
  const app = useApp();
  const [loaded, setLoaded] = useState(false);

  const load = () => {
    run(app);
    setLoaded(true);
  };

  return loaded ? (
    <AccountGate>
      <p>the app</p>
      {app.ui.accountModalOpen && <p>settings: {app.ui.accountTab}</p>}
    </AccountGate>
  ) : (
    <button onClick={load}>load</button>
  );
}

const click = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

const renderGate = async (run: (app: AppStore) => void) => {
  render(
    <AppStoreProvider>
      <LoadedGate run={run} />
    </AppStoreProvider>,
  );
  await click("load");
};

const replay = (app: AppStore) => {
  app.setAccount(account);
  app.setReplayWelcome(true);
};

/** Nothing is connected here, so the last step offers to leave it for later. */
const enter = async () => {
  if (screen.queryByRole("button", { name: "Next" })) await click("Next");
  await click("Not now, enter Vee");
};

beforeEach(() => {
  vi.mocked(createItem).mockReset();
  vi.mocked(getItems).mockResolvedValue({ message: "", payload: [] });
  vi.mocked(saveAccount)
    .mockReset()
    .mockImplementation(async (data) => ({ message: "", payload: data }));
});

describe("AccountGate", () => {
  it("shows the app when there is an account", async () => {
    await renderGate((app) => app.setAccount(account));

    expect(screen.getByText("the app")).toBeInTheDocument();
  });

  it("shows an error instead of the welcome setup when the account fails to load", async () => {
    await renderGate((app) => app.setAccountStatus("error"));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not load the account",
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
    expect(
      screen.queryByRole("button", { name: "Get started" }),
    ).not.toBeInTheDocument();

    await click("Restore a backup");
    expect(await screen.findByText("No backups here yet")).toBeVisible();
  });

  it("creates the first account and offers no way to skip it", async () => {
    await renderGate((app) => app.setAccount(null));

    expect(
      screen.queryByRole("button", { name: "Cancel" }),
    ).not.toBeInTheDocument();
    await click("Get started");
    await userEvent.type(screen.getByLabelText("Display name"), "New");
    await userEvent.type(screen.getByLabelText("Username"), "new");
    await enter();

    expect(saveAccount).toHaveBeenCalledWith(
      expect.objectContaining({ username: "new", displayName: "New" }),
    );
    expect(await screen.findByText("the app")).toBeInTheDocument();
    expect(createItem).not.toHaveBeenCalled();
  });

  it("adds the sample titles only when asked", async () => {
    vi.mocked(createItem).mockImplementation(async (item) => ({
      message: "",
      payload: item,
    }));
    await renderGate((app) => app.setAccount(null));
    await click("Get started");
    await userEvent.type(screen.getByLabelText("Display name"), "New");
    await userEvent.type(screen.getByLabelText("Username"), "new");
    await userEvent.click(
      screen.getByRole("switch", { name: "Add sample titles" }),
    );
    await enter();

    expect(await screen.findByText("the app")).toBeInTheDocument();
    expect(createItem).toHaveBeenCalledTimes(itemsSeed.length);
  });

  it("explains when the samples fail and goes on without them", async () => {
    vi.mocked(createItem).mockResolvedValue({
      error: untranslated("Could not save the item"),
    });
    await renderGate((app) => app.setAccount(null));
    await click("Get started");
    await userEvent.type(screen.getByLabelText("Display name"), "New");
    await userEvent.type(screen.getByLabelText("Username"), "new");
    await userEvent.click(
      screen.getByRole("switch", { name: "Add sample titles" }),
    );

    await enter();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save the item",
    );
    expect(saveAccount).not.toHaveBeenCalled();

    await enter();
    expect(await screen.findByText("the app")).toBeInTheDocument();
    expect(createItem).toHaveBeenCalledTimes(1);
  });

  it("keeps avatar, colors and key when the setup is replayed", async () => {
    await renderGate(replay);

    await click("Get started");
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
    const name = screen.getByLabelText("Display name");
    expect(name).toHaveValue("Ez");
    await userEvent.clear(name);
    await userEvent.type(name, "Renamed");
    await enter();

    expect(saveAccount).toHaveBeenCalledWith({
      ...account,
      displayName: "Renamed",
    });
  });

  it("can cancel a replay without saving", async () => {
    await renderGate(replay);

    await click("Cancel");

    expect(screen.getByText("the app")).toBeInTheDocument();
    expect(saveAccount).not.toHaveBeenCalled();
  });

  it("offers to connect the accounts before entering, and goes on where the person was", async () => {
    let app: AppStore | undefined;
    await renderGate((store) => {
      app = store;
      store.setAccount(null);
      store.setIntegrations([]);
    });
    await click("Get started");
    await userEvent.type(screen.getByLabelText("Display name"), "New");
    await userEvent.type(screen.getByLabelText("Username"), "new");
    await click("Next");
    expect(screen.getByRole("group", { name: "Accounts" })).toHaveFocus();
    expect(screen.getByRole("group", { name: "Stremio" })).toBeVisible();
    expect(screen.getByRole("group", { name: "Steam" })).toBeVisible();

    act(() => {
      app?.changeService("stremio", { activity: { status: "connecting" } });
    });
    await click("Enter Vee");

    expect(await screen.findByText("the app")).toBeInTheDocument();
    expect(screen.getByText("settings: integrations")).toBeInTheDocument();
  });
});
