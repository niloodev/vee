import { toast } from "@niloodev/frog-ui";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/integrations";
import { stremioErrors } from "@/core/controllers/stremio";
import { accountSchema } from "@/core/models/account";
import type { IIntegration, ILink } from "@/core/models/integrations";
import type { IItem } from "@/core/models/items";
import { AccountModal } from "@/modules/account/components/organisms";
import { SyncButton } from "@/modules/integrations/components/molecules";
import type { Connector } from "@/modules/integrations/integrations.types";
import { IntegrationsProvider } from "@/modules/integrations/providers";
import { createFakeConnector } from "@/modules/integrations/testing/fakeConnector";
import { Notices } from "@/modules/shell/components/organisms";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import { untranslated } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

const state = vi.hoisted(() => ({
  connectors: [] as unknown[],
  integrations: new Map<string, unknown>(),
  links: new Map<string, unknown>(),
}));

vi.mock("@/modules/integrations/connectors", () => ({
  CONNECTORS: state.connectors,
  connectorOf: () => state.connectors[0],
}));
vi.mock("@/core/controllers/backup", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createBackup: async () => ({ message: "", payload: "path" }),
}));
vi.mock("@/core/controllers/items", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createItem: async (item: IItem) => ({
    message: "",
    payload: { ...item, id: state.links.size + 1, uid: `uid-${item.title}` },
  }),
}));
vi.mock("@/core/controllers/integrations", async (importOriginal) => {
  const store =
    <T,>(map: Map<string, unknown>, keyOf: (value: T) => string) =>
    async (value: T) => {
      map.set(keyOf(value), value);
      return { message: "", payload: value };
    };
  const list = (map: Map<string, unknown>) => async () => ({
    message: "",
    payload: [...map.values()],
  });
  return {
    ...(await importOriginal<object>()),
    getIntegrations: vi.fn(list(state.integrations)),
    saveIntegration: store<IIntegration>(state.integrations, (v) => v.service),
    deleteIntegration: async () => {
      state.integrations.clear();
      state.links.clear();
      return { message: "", payload: null };
    },
    getLinks: list(state.links),
    saveLink: store<ILink>(state.links, (v) => v.externalId),
  };
});

let fake: ReturnType<typeof createFakeConnector>;

const connected: IIntegration = {
  service: "stremio",
  accountId: "a1",
  accountName: "Ana",
  access: "",
  autoSync: true,
  imported: true,
  lastSyncAt: new Date().toISOString(),
  needsReconnect: false,
  staleNotified: false,
};

function Controls() {
  const { setAccount, setItems, openAccountTab } = useApp();
  return (
    <button
      onClick={() => {
        setAccount(
          accountSchema.parse({
            username: "ez",
            displayName: "Ez",
            avatar: "",
            mediaColor: "",
            gamesColor: "",
          }),
        );
        setItems([]);
        openAccountTab("integrations");
      }}
    >
      start
    </button>
  );
}

const open = async () => {
  render(
    <AppStoreProvider>
      <IntegrationsProvider>
        <Controls />
        <SyncButton />
        <AccountModal />
        <Notices />
      </IntegrationsProvider>
    </AppStoreProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "start" }));
};
const panel = () => within(screen.getByRole("dialog", { name: "Settings" }));
const press = (name: string | RegExp) =>
  userEvent.click(panel().getByRole("button", { name }));

beforeEach(() => {
  toast.dismiss();
  state.integrations.clear();
  state.links.clear();
  fake = createFakeConnector();
  state.connectors.splice(0, state.connectors.length, fake.connector);
  fake.service.titles = [
    { id: "1", name: "Dark", value: 3 },
    { id: "2", name: "Trailer", value: 0, isSuggested: false },
  ];
});

const withGuide = (
  check: (key: string) => Promise<Message | null>,
): Connector["full"] => ({
  label: untranslated("Log in"),
  about: untranslated("Only this computer"),
  guideOf: () => ({
    name: "Stremio",
    steps: [untranslated("Open the page"), untranslated("Copy it")],
    maxLength: 32,
    pattern: /right|first/,
    openPage: async () => untranslated("No browser"),
    check,
  }),
});
const pasteKey = async (text: string) =>
  fireEvent.paste(await screen.findByLabelText("Key"), {
    clipboardData: { getData: () => text },
  });

describe("Integrations tab", () => {
  it("connects, shows what would come in with the suggested ones chosen, and imports", async () => {
    await open();
    await press("Connect");

    const preview = within(
      await screen.findByRole("dialog", { name: /Bring in titles: Stremio/ }),
    );
    expect(
      preview.getByRole("checkbox", { name: "Choose Dark" }),
    ).toBeChecked();
    expect(
      preview.getByRole("checkbox", { name: "Choose Trailer" }),
    ).not.toBeChecked();
    await userEvent.click(
      preview.getByRole("button", { name: "Bring in 1 title" }),
    );

    expect(await screen.findAllByText("1 title brought in")).not.toHaveLength(
      0,
    );
    expect(state.links.has("1")).toBe(true);
    expect(state.integrations.get("stremio")).toMatchObject({ imported: true });
  });

  it("does not lose the focus after an import that was opened from it", async () => {
    await open();
    await press("Connect");
    const inPreview = async (name: string) =>
      userEvent.click(
        within(
          await screen.findByRole("dialog", { name: /Bring in titles/ }),
        ).getByRole("button", { name }),
      );
    await inPreview("Not now");
    await press("Choose what comes in");
    await inPreview("Bring in 1 title");

    await screen.findAllByText("1 title brought in");
    expect(screen.getByRole("dialog", { name: "Settings" })).toContainElement(
      document.activeElement as HTMLElement,
    );
  });

  it("says why a service of this computer could not be read, and not to check the connection", async () => {
    state.integrations.set("stremio", connected);
    fake.connector.read = async () => ({
      titles: [],
      problem: "offline",
      error: untranslated("Not on this computer"),
    });
    await open();

    await press("Update now");

    expect(await screen.findAllByText("Not on this computer")).not.toHaveLength(
      0,
    );
    expect(screen.queryByText(/Check your connection/)).toBeNull();
  });

  it("does not offer a page to a service that has none", async () => {
    fake.connector.openAgain = undefined;
    fake.connector.connect = () => new Promise(() => {});
    await open();

    await press("Connect");

    expect(panel().getByText("Looking")).toBeVisible();
    expect(
      panel().queryByRole("button", { name: "Open again" }),
    ).not.toBeInTheDocument();
    expect(panel().getByRole("button", { name: "Cancel" })).toBeVisible();
  });

  it("lets the person open the page again or give up while it waits", async () => {
    const openAgain = vi.fn(async () => stremioErrors.offline);
    fake.connector.openAgain = openAgain;
    fake.connector.connect = ((signal) =>
      new Promise((resolve) =>
        signal.addEventListener("abort", () =>
          resolve({ ok: false, error: null }),
        ),
      )) satisfies Connector["connect"];
    await open();

    await press("Connect");
    expect(panel().getAllByText("Waiting for you")).not.toHaveLength(0);
    await press("Open again");
    expect(openAgain).toHaveBeenCalledTimes(1);
    expect(
      await screen.findAllByText(stremioErrors.offline.en),
    ).not.toHaveLength(0);
    await press("Cancel");

    expect(
      await panel().findByRole("button", { name: "Connect" }),
    ).toBeInTheDocument();
  });

  it("lets the person pick an account of this computer, and then reach the rest", async () => {
    const connect = vi.spyOn(fake.connector, "connect");
    fake.connector.accounts = async () => [
      { accountId: "a1", accountName: "Ana" },
      { accountId: "b2", accountName: "Bia" },
    ];
    fake.connector.full = {
      label: untranslated("Log in"),
      about: untranslated("Only this computer"),
    };
    fake.service.titles = [];
    await open();
    await userEvent.selectOptions(
      await panel().findByRole("combobox", { name: "Account" }),
      "Bia",
    );
    await press("Connect");
    expect(connect.mock.calls[0][1]).toMatchObject({ accountId: "b2" });

    const preview = within(
      await screen.findByRole("dialog", { name: /Bring in titles/ }),
    );
    await userEvent.click(preview.getByRole("button", { name: "Done" }));
    await userEvent.click(
      await panel().findByRole("button", { name: "Log in" }),
    );
    expect(connect.mock.calls[1][1]).toMatchObject({ isFull: true });
  });

  it("takes a key, tests it when it is pasted, and connects only with one that works", async () => {
    const connect = vi.spyOn(fake.connector, "connect");
    const check = vi
      .fn()
      .mockResolvedValueOnce(untranslated("Refused"))
      .mockResolvedValueOnce(null);
    fake.connector.full = withGuide(check);
    state.integrations.set("stremio", connected);
    await open();
    await press("Use a key");
    const guide = within(
      await screen.findByRole("dialog", { name: "Your key: Stremio" }),
    );
    expect(guide.getByRole("button", { name: "Test and save" })).toBeDisabled();
    await userEvent.click(guide.getByRole("button", { name: "Open the page" }));
    expect(await guide.findByText("No browser")).toBeVisible();

    fireEvent.paste(guide.getByLabelText("Key"), {
      clipboardData: { getData: () => "  wrong " },
    });
    expect(await guide.findByText("Refused")).toBeVisible();
    expect(connect).not.toHaveBeenCalled();

    await userEvent.clear(guide.getByLabelText("Key"));
    await userEvent.type(guide.getByLabelText("Key"), "right{Enter}");
    await waitFor(() =>
      expect(connect.mock.calls[0]?.[1]).toMatchObject({
        accountId: "a1",
        key: "right",
      }),
    );
    expect(check.mock.calls).toEqual([["wrong"], ["right"]]);
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Your key: Stremio" }),
      ).toBeNull(),
    );
  });

  it("holds to the key being tested, and to none when the guide is closed first", async () => {
    const connect = vi.spyOn(fake.connector, "connect");
    let answer: (error: Message | null) => void = () => {};
    const check = vi.fn(
      () => new Promise<Message | null>((resolve) => (answer = resolve)),
    );
    fake.connector.full = withGuide(check);
    state.integrations.set("stremio", connected);
    await open();
    await press("Use a key");

    await pasteKey("x".repeat(33));
    expect(screen.getByText(/longer than the key/)).toBeVisible();
    expect(check).not.toHaveBeenCalled();

    await pasteKey("first");
    await pasteKey("second");
    expect(screen.getByLabelText("Key")).toHaveValue("first");
    expect(check).toHaveBeenCalledTimes(1);

    const guide = within(
      screen.getByRole("dialog", { name: "Your key: Stremio" }),
    );
    await userEvent.click(guide.getByRole("button", { name: "Cancel" }));
    await act(async () => answer(null));
    expect(connect).not.toHaveBeenCalled();
  });

  it("lets a lost key be changed, without the login", async () => {
    const connect = vi.spyOn(fake.connector, "connect");
    fake.connector.full = withGuide(async () => null);
    fake.service.account = { ...fake.service.account, access: "key" };
    state.integrations.set("stremio", {
      ...connected,
      access: "key",
      autoSync: false,
      needsReconnect: true,
    });
    await open();
    expect(panel().getByRole("button", { name: "Log in" })).toBeVisible();
    await press("Use another key");
    await pasteKey("Key: right (copied\nwith the line)");

    await waitFor(() =>
      expect(connect.mock.calls[0]?.[1]).toMatchObject({ key: "right" }),
    );
    expect(
      await panel().findByRole("button", { name: "Update now" }),
    ).toBeVisible();
  });

  it.each([
    ["promises to delete the saved access", undefined, true],
    [
      "does not talk about an access a local service never had",
      async () => [{ accountId: "", accountName: "" }],
      false,
    ],
  ])("%s when disconnecting", async (_, accounts, isPromised) => {
    state.integrations.set("stremio", connected);
    fake.connector.accounts = accounts;
    await open();
    await press("Disconnect");

    const question = await screen.findByRole("alertdialog");
    expect(question.textContent?.includes("saved access")).toBe(isPromised);
  });

  it("asks before disconnecting", async () => {
    state.integrations.set("stremio", connected);
    await open();
    await press("Disconnect");

    const question = within(
      await screen.findByRole("alertdialog", { name: "Disconnect: Stremio" }),
    );
    await userEvent.click(question.getByRole("button", { name: "Disconnect" }));

    expect(await panel().findByText("Not connected")).toBeInTheDocument();
    expect(state.integrations.size).toBe(0);
  });

  it("turns the automatic sync off", async () => {
    state.integrations.set("stremio", connected);
    await open();
    await userEvent.click(
      panel().getByRole("switch", { name: "Update automatically" }),
    );

    await waitFor(() =>
      expect(state.integrations.get("stremio")).toMatchObject({
        autoSync: false,
      }),
    );
  });

  it("says when the services could not be loaded", async () => {
    vi.mocked(controllers.getIntegrations).mockResolvedValueOnce({
      error: controllers.integrationErrors.notLoaded,
    });
    await open();

    expect(
      panel().getByText(controllers.integrationErrors.notLoaded.en),
    ).toBeInTheDocument();
    await press("Try again");
    expect(await panel().findByText("Not connected")).toBeInTheDocument();
  });

  it("offers the choice again after the first import, with what was left out unmarked", async () => {
    await open();
    await press("Connect");
    const first = within(
      await screen.findByRole("dialog", { name: /Bring in titles/ }),
    );
    await userEvent.click(
      first.getByRole("button", { name: "Bring in 1 title" }),
    );
    await press("Choose what comes in");

    const again = within(
      await screen.findByRole("dialog", { name: /Bring in titles/ }),
    );
    expect(again.queryByRole("checkbox", { name: "Choose Dark" })).toBeNull();
    expect(
      again.getByRole("checkbox", { name: "Choose Trailer" }),
    ).not.toBeChecked();
    expect(again.getByRole("button", { name: "Bring in" })).toBeDisabled();
  });

  it("says how the update went and lets the person stop an import", async () => {
    state.integrations.set("stremio", { ...connected, autoSync: false });
    await open();
    await press("Update now");
    expect(await screen.findAllByText("1 title updated")).not.toHaveLength(0);

    let release = () => {};
    fake.connector.details = () =>
      new Promise((resolve) => (release = () => resolve(null)));
    await press("Choose what comes in");
    const preview = within(
      await screen.findByRole("dialog", { name: /Bring in titles/ }),
    );
    await userEvent.click(
      preview.getByRole("checkbox", { name: "Choose Trailer" }),
    );
    await userEvent.click(
      preview.getByRole("button", { name: "Bring in 1 title" }),
    );
    await press("Stop");
    release();

    expect(
      await panel().findByRole("button", { name: "Update now" }),
    ).toBeInTheDocument();
    expect(state.links.has("2")).toBe(false);
  });

  it("shows only what helps when the access is lost", async () => {
    state.integrations.set("stremio", { ...connected, needsReconnect: true });
    fake.service.problem = "expired";
    await open();

    expect(await panel().findByText("Access lost")).toBeInTheDocument();
    expect(
      panel().queryByRole("button", { name: "Update now" }),
    ).not.toBeInTheDocument();
    fake.service.problem = undefined;
    await press("Reconnect");
    expect(
      await panel().findByRole("button", { name: "Update now" }),
    ).toBeInTheDocument();
  });

  it("says there is nothing yet when the account is empty", async () => {
    fake.service.titles = [];
    await open();
    await press("Connect");
    const preview = within(
      await screen.findByRole("dialog", { name: /Bring in titles/ }),
    );
    await userEvent.click(preview.getByRole("button", { name: "Done" }));

    await waitFor(() =>
      expect(state.integrations.get("stremio")).toMatchObject({
        imported: true,
      }),
    );
  });
});

describe("automatic sync", () => {
  it("runs when the app opens and tells once that the access expired", async () => {
    state.integrations.set("stremio", connected);
    fake.service.problem = "expired";
    await open();

    expect(
      await screen.findAllByText("Vee lost access to Stremio"),
    ).not.toHaveLength(0);
    expect(state.integrations.get("stremio")).toMatchObject({
      needsReconnect: true,
    });
  });

  const reconnectInNotice = async () => {
    await screen.findAllByText(
      "Connect again to keep your library up to date.",
    );
    const card = panel().getByRole("group", { name: "Stremio" });
    const button = (
      await screen.findAllByRole("button", { name: "Reconnect", hidden: true })
    ).find((found) => !card.contains(found));
    act(() => button?.click());
  };

  it("does not open the login from the notice when a key was lost", async () => {
    const connect = vi.spyOn(fake.connector, "connect");
    fake.connector.full = withGuide(async () => null);
    fake.service.problem = "expired";
    state.integrations.set("stremio", { ...connected, access: "key" });
    await open();
    await panel().findByRole("button", { name: "Use another key" });
    await reconnectInNotice();

    expect(connect).not.toHaveBeenCalled();
  });

  it("asks what comes in when the notice leads to another account", async () => {
    fake.service.problem = "expired";
    state.integrations.set("stremio", connected);
    await open();
    await panel().findByText("Access lost");
    fake.service.problem = undefined;
    fake.service.account = { ...fake.service.account, accountId: "b2" };
    await reconnectInNotice();

    expect(
      await screen.findByRole("dialog", { name: /Bring in titles/ }),
    ).toBeInTheDocument();
  });

  it("does not run for a service that is not automatic", async () => {
    state.integrations.set("stremio", { ...connected, autoSync: false });
    const read = vi.spyOn(fake.connector, "read");
    await open();
    await act(async () => {});

    expect(read).not.toHaveBeenCalled();
  });

  it("looks again when the person comes back, but not every time", async () => {
    state.integrations.set("stremio", connected);
    const read = vi.spyOn(fake.connector, "read");
    await open();
    await waitFor(() => expect(read).toHaveBeenCalledTimes(1));

    act(() => void window.dispatchEvent(new Event("focus")));
    expect(read).toHaveBeenCalledTimes(1);

    const later = Date.now() + 2 * 60_000;
    vi.spyOn(Date, "now").mockReturnValue(later);
    act(() => void window.dispatchEvent(new Event("focus")));
    await waitFor(() => expect(read).toHaveBeenCalledTimes(2));
    vi.mocked(Date.now).mockRestore();
  });
});

describe("SyncButton", () => {
  const syncButton = () =>
    screen.findByRole("button", {
      name: /Update your connected services/,
      hidden: true,
    });

  it("is not there without a connected service", async () => {
    await open();

    expect(
      screen.queryByRole("button", {
        name: /Update your connected services/,
        hidden: true,
      }),
    ).not.toBeInTheDocument();
  });

  it("updates and says how it went", async () => {
    state.integrations.set("stremio", { ...connected, autoSync: false });
    await open();
    (await syncButton()).click();

    expect(await screen.findAllByText("1 title updated")).not.toHaveLength(0);
  });

  it("leads to the choice when nothing came in yet", async () => {
    state.integrations.set("stremio", {
      ...connected,
      autoSync: false,
      imported: false,
    });
    await open();

    expect(
      await screen.findAllByRole("button", {
        name: "Choose what comes in",
        hidden: true,
      }),
    ).toHaveLength(2);
  });

  const reconnect = async () => {
    const button = await screen.findByRole("button", {
      name: "Reconnect: Stremio",
      hidden: true,
    });
    act(() => button.click());
  };

  it("connects again when the access was lost", async () => {
    state.integrations.set("stremio", {
      ...connected,
      autoSync: false,
      needsReconnect: true,
    });
    await open();
    await reconnect();

    expect(
      await panel().findByRole("button", { name: "Update now" }),
    ).toBeVisible();
  });

  it("leads to the card, and not to the login, when a key was lost", async () => {
    const connect = vi.spyOn(fake.connector, "connect");
    fake.connector.full = withGuide(async () => null);
    state.integrations.set("stremio", {
      ...connected,
      access: "key",
      autoSync: false,
      needsReconnect: true,
    });
    await open();
    await userEvent.click(panel().getByRole("tab", { name: "Theme" }));
    await reconnect();

    expect(
      await panel().findByRole("button", { name: "Use another key" }),
    ).toBeVisible();
    expect(connect).not.toHaveBeenCalled();
  });
});
