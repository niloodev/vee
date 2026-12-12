import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { saveAccount } from "@/core/controllers/account";
import type { IAccount } from "@/core/models/account";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import type { AppStore } from "@/modules/shell/store/appSlice";

import { AccountGate } from "./AccountGate";

vi.mock("@/core/controllers/account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveAccount: vi.fn(),
}));

const account: IAccount = {
  username: "ez",
  displayName: "Ez",
  avatar: "data:image/png;base64,AAAA",
  mediaColor: "#e16bd0",
  gamesColor: "#a06bff",
  mcpEnabled: true,
  mcpKey: "vee_sk_saved",
};

function LoadedGate({ run }: { run: (app: AppStore) => void }) {
  const app = useApp();
  const [loaded, setLoaded] = useState(false);

  const load = () => {
    run(app);
    setLoaded(true);
  };

  return loaded ? (
    <AccountGate>the app</AccountGate>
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

beforeEach(() => {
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
  });

  it("creates the first account and offers no way to skip it", async () => {
    await renderGate((app) => app.setAccount(null));

    expect(
      screen.queryByRole("button", { name: "Cancel" }),
    ).not.toBeInTheDocument();
    await click("Get started");
    await userEvent.type(screen.getByLabelText("Display name"), "New");
    await userEvent.type(screen.getByLabelText("Username"), "new");
    await click("Enter Vee");

    expect(saveAccount).toHaveBeenCalledWith(
      expect.objectContaining({ username: "new", displayName: "New" }),
    );
    expect(await screen.findByText("the app")).toBeInTheDocument();
  });

  it("keeps avatar, colors and key when the setup is replayed", async () => {
    await renderGate(replay);

    await click("Get started");
    const name = screen.getByLabelText("Display name");
    expect(name).toHaveValue("Ez");
    await userEvent.clear(name);
    await userEvent.type(name, "Renamed");
    await click("Enter Vee");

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
});
