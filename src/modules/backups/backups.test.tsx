import { toast } from "@niloodev/frog-ui";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/backup";
import type { BackupFile, BackupFolder } from "@/core/models/backup";
import type { IAccount } from "@/core/models/account";
import type { IItem } from "@/core/models/items";
import { BackupsPanel } from "@/modules/backups/components/organisms";
import { BackupsProvider } from "@/modules/backups/providers";
import { asWhole, inOrder } from "@/modules/library/services";
import { Notices } from "@/modules/shell/components/organisms";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import {
  BROUGHT,
  REPLACED,
  RESTORED_FLAG,
} from "./services/backups/backups.constants";

vi.mock("@/core/controllers/backup", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  checkBackup: vi.fn(),
  copyToBackupFolder: vi.fn(),
  forgetBackupFolder: vi.fn(),
  getBackupFolder: vi.fn(),
  listBackups: vi.fn(),
  pickBackup: vi.fn(),
  pickBackupFolder: vi.fn(),
  restoreBackup: vi.fn(),
}));

const { backupErrors } = controllers;
const ok = <T,>(payload: T) => ({ message: "", payload });
const reload = vi.fn();

const folder = (lastCopyAt: string | null): BackupFolder => ({
  folder: "C:\\Cloud\\Vee backups",
  isThere: true,
  lastCopyAt,
});

const local: BackupFile = {
  place: "computer",
  name: "vee-20261227-120000-000.db",
  computer: null,
  isOwn: true,
  takenAt: "2026-12-27T12:00:00.000Z",
  size: 3 * 1024 * 1024,
};
const copied: BackupFile = {
  ...local,
  place: "folder",
  name: "vee-DESK-20261228-120000-000.db",
  computer: "DESK",
  isOwn: false,
  takenAt: "2026-12-28T12:00:00.000Z",
};

function Ready({ items, children }: { items: IItem[]; children: ReactNode }) {
  const { setAccount, setItems, account } = useApp();

  useEffect(() => {
    setAccount({ displayName: "Ez" } as IAccount);
    setItems(items);
  }, [items, setAccount, setItems]);

  return account.data ? children : null;
}

const SOME = [{ id: 1, title: "A", domain: "media" } as IItem];
const NONE: IItem[] = [];

const open = (items = SOME) =>
  render(
    <AppStoreProvider>
      <BackupsProvider>
        <Ready items={items}>
          <BackupsPanel />
        </Ready>
      </BackupsProvider>
      <Notices />
    </AppStoreProvider>,
  );

const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole("button", { name }));

beforeEach(() => {
  toast.dismiss();
  sessionStorage.clear();
  vi.resetAllMocks();
  vi.mocked(controllers.getBackupFolder).mockResolvedValue(ok(null));
  vi.mocked(controllers.listBackups).mockResolvedValue(ok([local, copied]));
  vi.stubGlobal("location", { ...window.location, reload });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the daily copy", () => {
  it("stays off until the person chooses a folder, and copies right away", async () => {
    vi.mocked(controllers.pickBackupFolder).mockImplementation(async () => {
      vi.mocked(controllers.getBackupFolder).mockResolvedValue(
        ok(folder(new Date().toISOString())),
      );
      return ok(folder(null));
    });
    vi.mocked(controllers.copyToBackupFolder).mockResolvedValue(
      ok(folder(new Date().toISOString())),
    );
    open();
    expect(await screen.findByText("Off")).toBeVisible();
    expect(controllers.copyToBackupFolder).not.toHaveBeenCalled();

    await click("Choose a folder");

    expect(await screen.findByText(/Last copy today at/)).toBeVisible();
    expect(screen.getByText("C:\\Cloud\\Vee backups")).toBeVisible();
    expect(screen.getByRole("button", { name: "Change folder" })).toHaveFocus();
    expect(controllers.copyToBackupFolder).toHaveBeenCalledTimes(1);
  });

  it("changes nothing when the person gives up on the picker", async () => {
    vi.mocked(controllers.pickBackupFolder).mockResolvedValue(ok(null));
    open();

    await click("Choose a folder");

    expect(screen.getByText("Off")).toBeVisible();
  });

  it("does not copy twice in a day, nor an empty library", async () => {
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(
      ok(folder(new Date().toISOString())),
    );
    const { unmount } = open();
    expect(await screen.findByText("On")).toBeVisible();
    unmount();

    vi.mocked(controllers.getBackupFolder).mockResolvedValue(ok(folder(null)));
    open(NONE);
    expect(await screen.findByText("No copy yet")).toBeVisible();

    expect(controllers.copyToBackupFolder).not.toHaveBeenCalled();
  });

  it("waits for an import to end", async () => {
    let finish = () => {};
    void asWhole(() => new Promise<void>((resolve) => (finish = resolve)));
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(ok(folder(null)));
    vi.mocked(controllers.copyToBackupFolder).mockImplementation(async () => {
      const done = ok(folder(new Date().toISOString()));
      vi.mocked(controllers.getBackupFolder).mockResolvedValue(done);
      return done;
    });
    open();
    expect(await screen.findByText("Copying")).toBeVisible();
    expect(controllers.copyToBackupFolder).not.toHaveBeenCalled();

    await act(async () => finish());

    await waitFor(() =>
      expect(controllers.copyToBackupFolder).toHaveBeenCalledTimes(1),
    );
  });

  it("tells about a failure once, with the way to the backups", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(ok(folder(null)));
    vi.mocked(controllers.copyToBackupFolder).mockResolvedValue({
      error: backupErrors.folderMissing,
    });
    open();
    expect(
      await screen.findByText("The automatic backup did not work"),
    ).toBeVisible();

    await act(async () => {
      toast.dismiss();
      await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    });

    expect(controllers.copyToBackupFolder).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(
        screen.queryByText("The automatic backup did not work"),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByText(backupErrors.folderMissing.en)).toBeVisible();
  });

  it("tells about a new failure after a copy that worked", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(ok(folder(null)));
    const failure = { error: backupErrors.notCopied };
    vi.mocked(controllers.copyToBackupFolder).mockResolvedValueOnce(failure);
    open();
    const notice = "The automatic backup did not work";
    expect(await screen.findByText(notice)).toBeVisible();

    vi.mocked(controllers.copyToBackupFolder).mockImplementationOnce(
      async () => {
        const done = ok(folder(new Date().toISOString()));
        vi.mocked(controllers.getBackupFolder).mockResolvedValue(done);
        return done;
      },
    );
    await click("Back up now");
    expect(await screen.findByText(/Last copy today/)).toBeVisible();
    await waitFor(() =>
      expect(screen.queryByText(notice)).not.toBeInTheDocument(),
    );

    vi.mocked(controllers.copyToBackupFolder).mockResolvedValueOnce(failure);
    await act(async () => {
      vi.setSystemTime(Date.now() + 24 * 60 * 60 * 1000);
      await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    });

    expect(await screen.findByText(notice)).toBeVisible();
  });

  it("does not say it is off when it could not find out, and forgets the error once the folder is back", async () => {
    vi.mocked(controllers.getBackupFolder).mockResolvedValue({
      error: backupErrors.folderNotRead,
    });
    open();
    expect(await screen.findByText("Could not check")).toBeVisible();
    expect(screen.getByText(backupErrors.folderNotRead.en)).toBeVisible();
    expect(screen.queryByText("Off")).not.toBeInTheDocument();

    vi.mocked(controllers.getBackupFolder).mockResolvedValue(
      ok(folder(new Date().toISOString())),
    );
    await click("Restore");

    expect(await screen.findByText("On")).toBeInTheDocument();
    expect(
      screen.queryByText(backupErrors.folderNotRead.en),
    ).not.toBeInTheDocument();
  });

  it("says when the picker does not open", async () => {
    vi.mocked(controllers.pickBackupFolder).mockResolvedValue({
      error: backupErrors.pickerNotOpened,
    });
    open();

    await click("Choose a folder");

    expect(
      await screen.findByText(backupErrors.pickerNotOpened.en),
    ).toBeVisible();
  });

  it("goes back to the button that asked when the person keeps it on", async () => {
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(
      ok(folder(new Date().toISOString())),
    );
    open();
    await click("Turn off");
    const dialog = await screen.findByRole("alertdialog");

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" }),
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Turn off" })).toHaveFocus(),
    );
  });

  it("confirms a copy the person asked for, and does not call a folder out of reach empty", async () => {
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(
      ok({ ...folder(new Date().toISOString()), isThere: false }),
    );
    vi.mocked(controllers.copyToBackupFolder).mockResolvedValue(
      ok(folder(null)),
    );
    open();
    expect(await screen.findByText("Folder not found")).toBeVisible();
    expect(screen.getByText(/cannot be seen right now/)).toBeVisible();
    expect(screen.queryByText("No copy yet")).not.toBeInTheDocument();

    await click("Back up now");

    expect((await screen.findAllByText("Backup done"))[0]).toBeVisible();
  });

  it("copies to a folder chosen while another copy was running", async () => {
    let finish = () => {};
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(
      ok(folder(new Date().toISOString())),
    );
    vi.mocked(controllers.copyToBackupFolder)
      .mockImplementationOnce(async () => {
        await new Promise<void>((resolve) => (finish = resolve));
        return ok(folder(null));
      })
      .mockResolvedValue(ok(folder(null)));
    const other = { ...folder(null), folder: "D:\\Other" };
    vi.mocked(controllers.pickBackupFolder).mockImplementation(async () => {
      vi.mocked(controllers.getBackupFolder).mockResolvedValue(ok(other));
      return ok(other);
    });
    open();
    await click("Back up now");
    await click("Change folder");
    expect(await screen.findByText("D:\\Other")).toBeVisible();

    await act(async () => finish());

    await waitFor(() =>
      expect(controllers.copyToBackupFolder).toHaveBeenCalledTimes(2),
    );
  });

  it("turns off, and says when it could not", async () => {
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(
      ok(folder(new Date().toISOString())),
    );
    vi.mocked(controllers.forgetBackupFolder)
      .mockResolvedValueOnce({ error: backupErrors.folderNotSaved })
      .mockResolvedValueOnce(ok(null));
    open();

    const turnOff = async () => {
      await click("Turn off");
      const dialog = await screen.findByRole("alertdialog");
      expect(dialog).toHaveAccessibleDescription(/stay in the folder/);
      await userEvent.click(
        within(dialog).getByRole("button", { name: "Turn off" }),
      );
    };
    await turnOff();
    expect(
      await screen.findByText(backupErrors.folderNotSaved.en),
    ).toBeVisible();
    expect(screen.getByText("On")).toBeVisible();

    await turnOff();
    expect(await screen.findByText("Off")).toBeVisible();
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Choose a folder" }),
      ).toHaveFocus(),
    );
  });
});

describe("restoring", () => {
  const openBackup = async (origin: string) => {
    await click("Restore");
    const row = (await screen.findByText(origin)).closest("tr") as HTMLElement;
    await userEvent.click(within(row).getByRole("button"));
  };
  const confirm = async () => {
    const dialog = await screen.findByRole("alertdialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Restore" }),
    );
  };

  it.each([
    [REPLACED, true],
    [BROUGHT, false],
  ])(
    "says once that it worked, and where the library of before is: %s",
    async (flag, hadLibrary) => {
      sessionStorage.setItem(RESTORED_FLAG, flag);
      open();

      expect((await screen.findAllByText("Backup restored"))[0]).toBeVisible();
      expect(screen.queryAllByText(/library you had before/).length > 0).toBe(
        hadLibrary,
      );
      expect(sessionStorage.getItem(RESTORED_FLAG)).toBeNull();
    },
  );

  it("lists the newest first and shows what a backup has before anything changes", async () => {
    vi.mocked(controllers.checkBackup).mockResolvedValue(
      ok({ media: 152, games: 1 }),
    );
    open();

    await openBackup("Folder, DESK");

    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("152 titles and 1 game");
    expect(dialog).toHaveTextContent("1 title and 0 games");
    expect(dialog).toHaveTextContent("connect again");
    expect(dialog).toHaveTextContent("Folder, DESK");
    const origins = within(screen.getByRole("table", { hidden: true }))
      .getAllByText(/^(Folder, DESK|This computer)$/)
      .map(({ textContent }) => textContent);
    expect(origins).toEqual(["Folder, DESK", "This computer"]);
    expect(controllers.restoreBackup).not.toHaveBeenCalled();
  });

  it("replaces the library after every write, holds the next ones and loads the window again", async () => {
    vi.mocked(controllers.checkBackup).mockResolvedValue(
      ok({ media: 1, games: 0 }),
    );
    const order: string[] = [];
    vi.mocked(controllers.restoreBackup).mockImplementation(async () => {
      order.push("restore");
      return ok(null);
    });
    open();
    await openBackup("This computer");
    let finish = () => {};
    void inOrder(async () => {
      await new Promise<void>((resolve) => (finish = resolve));
      order.push("write");
    });

    await confirm();
    expect(controllers.restoreBackup).not.toHaveBeenCalled();
    finish();

    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(order).toEqual(["write", "restore"]);
    expect(controllers.restoreBackup).toHaveBeenCalledWith(local);
    expect(sessionStorage.getItem(RESTORED_FLAG)).toBe(REPLACED);
    const late = vi.fn(async () => {});
    void inOrder(late);
    await act(async () => {});
    expect(late).not.toHaveBeenCalled();
  });
});
