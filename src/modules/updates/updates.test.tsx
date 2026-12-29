import { toast } from "@niloodev/frog-ui";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { accountErrors, saveAccount } from "@/core/controllers/account";
import * as controllers from "@/core/controllers/updates";
import { accountSchema } from "@/core/models/account";
import type { DownloadProgress } from "@/core/models/updates";
import { AccountModal } from "@/modules/account/components/organisms";
import { DashboardSide, Notices } from "@/modules/shell/components/organisms";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import { UpdateDialog } from "@/modules/updates/components/organisms";
import { UpdatesProvider } from "@/modules/updates/providers";

vi.mock("@/core/controllers/account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveAccount: vi.fn(),
}));

vi.mock("@/core/controllers/updates", async (importOriginal) => ({
  ...(await importOriginal<typeof controllers>()),
  getAppRelease: vi.fn(),
  findUpdate: vi.fn(),
  downloadUpdate: vi.fn(),
  installUpdate: vi.fn(),
  openReleases: vi.fn(),
}));

const { updateErrors } = controllers;
const DAY = 24 * 60 * 60_000;
const done = { message: "", payload: null };

const account = (checkUpdates: boolean) =>
  accountSchema.parse({
    username: "ez",
    displayName: "Ez",
    avatar: "",
    mediaColor: "",
    gamesColor: "",
    checkUpdates,
    staysOpen: true,
  });

function Controls() {
  const { setAccount, openAccountModal } = useApp();
  return (
    <>
      <button onClick={() => setAccount(account(true))}>sign in</button>
      <button onClick={() => setAccount(account(false))}>sign in, off</button>
      <button onClick={openAccountModal}>settings</button>
    </>
  );
}

const publish = (version: string | null, notes = "### Added\n- Menus.") =>
  vi.mocked(controllers.findUpdate).mockResolvedValue({
    message: "",
    payload: version ? { version, notes } : null,
  });

const release = (canUpdate: boolean) =>
  vi.mocked(controllers.getAppRelease).mockResolvedValue({
    message: "",
    payload: { version: "1.4.0", canUpdate },
  });

const open = async (signIn = "sign in") => {
  render(
    <AppStoreProvider>
      <UpdatesProvider>
        <Controls />
        <DashboardSide />
        <AccountModal />
        <UpdateDialog />
        <Notices />
      </UpdatesProvider>
    </AppStoreProvider>,
  );
  await click(signIn);
};

const click = (name: string | RegExp) =>
  userEvent.click(screen.getByRole("button", { name }));
const notice = (text: string) => screen.queryAllByText(text).length > 0;
const dialog = () => screen.getByRole("dialog", { name: "Update Vee" });
const announced = () =>
  within(dialog())
    .getAllByRole("status")
    .map((region) => region.textContent)
    .join(" ");
const openAbout = async () => {
  await click("settings");
  await userEvent.click(screen.getByRole("tab", { name: "About" }));
};
const openNews = async () => {
  await open();
  await userEvent.click(
    await screen.findByRole("button", { name: "See what is new" }),
  );
};

beforeEach(() => {
  toast.dismiss();
  vi.clearAllMocks();
  release(true);
  publish(null);
  vi.mocked(controllers.downloadUpdate).mockResolvedValue(done);
  vi.mocked(controllers.installUpdate).mockReturnValue(new Promise(() => {}));
  vi.mocked(controllers.openReleases).mockResolvedValue(done);
});

describe("the check when Vee opens", () => {
  it("waits for the account, and says nothing when there is nothing new", async () => {
    render(
      <AppStoreProvider>
        <UpdatesProvider>
          <Controls />
          <Notices />
        </UpdatesProvider>
      </AppStoreProvider>,
    );
    await waitFor(() => expect(controllers.getAppRelease).toHaveBeenCalled());
    expect(controllers.findUpdate).not.toHaveBeenCalled();

    await click("sign in");

    await waitFor(() => expect(controllers.findUpdate).toHaveBeenCalledOnce());
    expect(screen.queryByText(/available/)).toBeNull();
  });

  it("asks nothing until the account turns it on", async () => {
    await open("sign in, off");
    expect(controllers.findUpdate).not.toHaveBeenCalled();

    await click("sign in");
    await waitFor(() => expect(controllers.findUpdate).toHaveBeenCalledOnce());
  });

  it("never asks in a copy that does not update itself", async () => {
    release(false);
    await open();
    await userEvent.click(screen.getByRole("button", { name: /^Ez/ }));

    expect(
      await screen.findByRole("menuitem", { name: "Settings" }),
    ).toBeVisible();
    expect(screen.queryByRole("menuitem", { name: /updat/i })).toBeNull();
    expect(controllers.findUpdate).not.toHaveBeenCalled();
  });

  it("fails in silence", async () => {
    vi.mocked(controllers.findUpdate).mockResolvedValue({
      error: updateErrors.notChecked,
    });
    await open();
    await waitFor(() => expect(controllers.findUpdate).toHaveBeenCalled());

    expect(screen.queryByText(updateErrors.notChecked.en)).toBeNull();
    await openAbout();
    expect(screen.getByText("Not checked yet")).toBeVisible();
  });

  it("asks again after a day, and tells about each version once", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      publish("1.5.0");
      await open();
      await screen.findByRole("button", { name: "See what is new" });
      expect(notice("Vee 1.5.0 is available")).toBe(true);
      await click("Dismiss");

      await act(() => vi.advanceTimersByTimeAsync(DAY));
      expect(controllers.findUpdate).toHaveBeenCalledTimes(2);
      expect(notice("Vee 1.5.0 is available")).toBe(false);

      publish("1.6.0");
      await act(() => vi.advanceTimersByTimeAsync(DAY));
      expect(notice("Vee 1.6.0 is available")).toBe(true);

      publish("1.7.0");
      await act(() => vi.advanceTimersByTimeAsync(DAY));
      expect(notice("Vee 1.7.0 is available")).toBe(true);
      await waitFor(() => expect(notice("Vee 1.6.0 is available")).toBe(false));

      publish(null);
      await act(() => vi.advanceTimersByTimeAsync(DAY));
      await waitFor(() => expect(notice("Vee 1.7.0 is available")).toBe(false));
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the update dialog", () => {
  it("does not ask while it downloads, and ignores an answer that comes late", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      publish("1.5.0");
      vi.mocked(controllers.downloadUpdate).mockReturnValue(
        new Promise(() => {}),
      );
      await openNews();
      let answer = () => {};
      vi.mocked(controllers.findUpdate).mockReturnValue(
        new Promise((resolve) => {
          answer = () => resolve({ message: "", payload: null });
        }),
      );
      await act(() => vi.advanceTimersByTimeAsync(DAY));
      expect(controllers.findUpdate).toHaveBeenCalledTimes(2);

      await click("Update and reopen");
      await act(async () => answer());
      expect(announced()).toContain("Downloading");

      await act(() => vi.advanceTimersByTimeAsync(DAY));
      expect(controllers.findUpdate).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows both versions and the notes, and downloads nothing before the yes", async () => {
    publish("1.5.0");
    await openNews();

    expect(dialog()).toHaveTextContent("Version 1.5.0. You have 1.4.0.");
    expect(within(dialog()).getByText("Added")).toBeVisible();
    expect(within(dialog()).getByText("Menus.")).toBeVisible();

    await userEvent.click(
      within(dialog()).getByRole("button", { name: "Later" }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(controllers.downloadUpdate).not.toHaveBeenCalled();
  });

  it("downloads with progress, installs, and cannot be closed in the last step", async () => {
    publish("1.5.0");
    let tell: (progress: DownloadProgress) => void = () => {};
    let finish = () => {};
    vi.mocked(controllers.downloadUpdate).mockImplementation(
      (_, onProgress) => {
        tell = onProgress;
        return new Promise((resolve) => (finish = () => resolve(done)));
      },
    );
    await openNews();
    await click("Update and reopen");

    act(() => tell({ received: 40, total: 100 }));
    expect(within(dialog()).getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "40",
    );
    expect(announced()).toContain("Downloading");
    within(dialog()).getByRole("button", { name: "Cancel download" }).focus();

    await act(async () => finish());
    await waitFor(() =>
      expect(controllers.installUpdate).toHaveBeenCalledOnce(),
    );
    expect(announced()).toContain("Installing");
    expect(
      within(dialog()).getByRole("button", { name: /Update and reopen/ }),
    ).toHaveFocus();
    expect(
      within(dialog()).getByRole("button", { name: "Later" }),
    ).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(dialog()).toBeVisible();
  });

  it("gives up on the download only through its own button", async () => {
    publish("1.5.0");
    let finish = () => {};
    vi.mocked(controllers.downloadUpdate).mockReturnValue(
      new Promise((resolve) => (finish = () => resolve(done))),
    );
    await openNews();
    await click("Update and reopen");
    await userEvent.keyboard("{Escape}");
    expect(dialog()).toBeVisible();

    await click("Cancel download");
    await act(async () => finish());

    expect(
      within(dialog()).getByRole("button", { name: "Later" }),
    ).toBeEnabled();
    expect(controllers.installUpdate).not.toHaveBeenCalled();
  });

  it("explains a refused file, with a way out and another try", async () => {
    publish("1.5.0", "");
    vi.mocked(controllers.downloadUpdate).mockResolvedValue({
      error: updateErrors.notTrusted,
    });
    await openNews();
    expect(dialog()).toHaveTextContent("came without notes");
    await click("Open GitHub");
    expect(controllers.openReleases).toHaveBeenCalledOnce();
    await click("Update and reopen");

    expect(
      await screen.findByText(updateErrors.notTrusted.en),
    ).toBeInTheDocument();
    await click("Open GitHub");
    expect(controllers.openReleases).toHaveBeenCalledTimes(2);
    await click("Try again");
    expect(controllers.downloadUpdate).toHaveBeenCalledTimes(2);

    await screen.findByText(updateErrors.notTrusted.en);
    await click("Later");
    await openAbout();
    expect(screen.queryByText(updateErrors.notTrusted.en)).toBeNull();
    await userEvent.click(
      screen.getAllByRole("button", { name: "See what is new" })[0],
    );
    expect(dialog()).not.toHaveTextContent(updateErrors.notTrusted.en);
  });
});

describe("the menu of the profile", () => {
  const choose = async (name: string) => {
    await userEvent.click(screen.getByRole("button", { name: /^Ez/ }));
    await userEvent.click(await screen.findByRole("menuitem", { name }));
  };

  it("checks and tells when there is nothing new, or why it could not", async () => {
    await open("sign in, off");
    await choose("Check for updates");
    await waitFor(() => expect(notice("Vee is up to date")).toBe(true));

    vi.mocked(controllers.findUpdate).mockResolvedValue({
      error: updateErrors.notChecked,
    });
    await choose("Check for updates");
    expect(
      await screen.findByText(updateErrors.notChecked.en),
    ).toBeInTheDocument();
  });

  it("takes the notice away when the news open from the menu", async () => {
    publish("1.5.0");
    await open();
    await screen.findByRole("button", { name: "See what is new" });
    await choose("Update to 1.5.0");

    expect(dialog()).toBeVisible();
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "See what is new" }),
      ).toBeNull(),
    );
  });

  it("says it is checking until the answer comes", async () => {
    let answer = () => {};
    await open("sign in, off");
    vi.mocked(controllers.findUpdate).mockReturnValue(
      new Promise((resolve) => {
        answer = () => resolve({ message: "", payload: null });
      }),
    );
    await choose("Check for updates");
    expect(notice("Checking for updates")).toBe(true);

    await act(async () => answer());
    await waitFor(() => expect(notice("Checking for updates")).toBe(false));
    expect(notice("Vee is up to date")).toBe(true);
  });

  it("does not open over another dialog: it tells instead", async () => {
    let answer = () => {};
    await open("sign in, off");
    vi.mocked(controllers.findUpdate).mockReturnValue(
      new Promise((resolve) => {
        answer = () =>
          resolve({ message: "", payload: { version: "1.5.0", notes: "" } });
      }),
    );
    await choose("Check for updates");
    await click("settings");
    await act(async () => answer());

    expect(screen.queryByRole("dialog", { name: "Update Vee" })).toBeNull();
    await waitFor(() => expect(notice("Vee 1.5.0 is available")).toBe(true));
  });

  it("opens the news when it finds a version, and keeps it in the menu", async () => {
    await open("sign in, off");
    publish("1.5.0");
    await choose("Check for updates");
    await waitFor(() => expect(dialog()).toBeVisible());

    await userEvent.keyboard("{Escape}");
    await choose("Update to 1.5.0");
    expect(dialog()).toBeVisible();
  });
});

describe("the About tab", () => {
  it("says why there is no version", async () => {
    vi.mocked(controllers.getAppRelease).mockResolvedValue({
      error: updateErrors.releaseNotRead,
    });
    await open();
    await openAbout();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      updateErrors.releaseNotRead.en,
    );
    expect(screen.queryByText("The last check failed")).toBeNull();
  });

  it("keeps the focus on the button that turns into the news", async () => {
    await open("sign in, off");
    await openAbout();
    publish("1.5.0");
    await click("Check now");

    expect(
      await screen.findByRole("button", { name: "See what is new" }),
    ).toHaveFocus();
  });

  it("checks on demand and says why it failed", async () => {
    await open("sign in, off");
    await openAbout();
    expect(screen.getByText("Vee 1.4.0")).toBeVisible();

    await click("Check now");
    expect(await screen.findByText("Vee is up to date")).toBeVisible();

    vi.mocked(controllers.findUpdate).mockResolvedValue({
      error: updateErrors.notChecked,
    });
    await click("Check now");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      updateErrors.notChecked.en,
    );
    expect(screen.getByText("The last check failed")).toBeVisible();
  });

  it("turns the check on open off with the rest of the settings", async () => {
    vi.mocked(saveAccount).mockResolvedValue({
      error: accountErrors.accountNotSaved,
    });
    await open();
    await openAbout();
    await userEvent.click(
      screen.getByRole("switch", { name: /Check when Vee opens/ }),
    );
    await click("Save");

    expect(saveAccount).toHaveBeenCalledWith(
      expect.objectContaining({ checkUpdates: false }),
    );
  });

  it("points to GitHub in a copy that does not update itself", async () => {
    release(false);
    vi.mocked(controllers.openReleases).mockResolvedValue({
      error: updateErrors.pageNotOpened,
    });
    await open();
    await openAbout();

    expect(screen.getByText(/does not update itself/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Check now" })).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
    await click("Open GitHub");
    expect(
      await screen.findByText(updateErrors.pageNotOpened.en),
    ).toBeInTheDocument();
  });
});
