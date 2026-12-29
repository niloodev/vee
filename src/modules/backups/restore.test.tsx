import { toast } from "@niloodev/frog-ui";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/backup";
import type { BackupFile } from "@/core/models/backup";
import { RestoreDialog } from "@/modules/backups/components/organisms";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";

vi.mock("@/core/controllers/backup", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  checkBackup: vi.fn(),
  getBackupFolder: vi.fn(),
  listBackups: vi.fn(),
  pickBackup: vi.fn(),
  restoreBackup: vi.fn(),
}));

const { backupErrors } = controllers;
const ok = <T,>(payload: T) => ({ message: "", payload });
const file: BackupFile = {
  place: "file",
  name: "mine.db",
  computer: null,
  isOwn: false,
  takenAt: null,
  size: 100,
};

const open = (onClose = vi.fn()) =>
  render(
    <AppStoreProvider>
      <RestoreDialog onClose={onClose} />
    </AppStoreProvider>,
  );

const click = async (name: string) =>
  userEvent.click(await screen.findByRole("button", { name }));

beforeEach(() => {
  toast.dismiss();
  vi.resetAllMocks();
  vi.mocked(controllers.getBackupFolder).mockResolvedValue(ok(null));
  vi.mocked(controllers.listBackups).mockResolvedValue(ok([]));
});

describe("RestoreDialog", () => {
  it("offers a file when there is no backup, and says why one does not serve", async () => {
    vi.mocked(controllers.pickBackup).mockResolvedValue(ok(file));
    vi.mocked(controllers.checkBackup).mockResolvedValue({
      error: backupErrors.newer,
    });
    open();
    const empty = await screen.findByText("No backups here yet");
    expect(empty.closest("[role=status]")).not.toBeNull();
    await waitFor(() =>
      expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(
        true,
      ),
    );

    await click("Choose a file");

    expect(await screen.findByText(backupErrors.newer.en)).toBeVisible();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("keeps the dialog open and tells when the library could not be replaced", async () => {
    vi.mocked(controllers.pickBackup).mockResolvedValue(ok(file));
    vi.mocked(controllers.checkBackup).mockResolvedValue(
      ok({ media: 2, games: 3 }),
    );
    vi.mocked(controllers.restoreBackup).mockResolvedValue({
      error: backupErrors.notReplaced,
    });
    const onClose = vi.fn();
    open(onClose);
    await screen.findByText("No backups here yet");

    await click("Choose a file");
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("2 titles and 3 games");
    expect(dialog).not.toHaveTextContent("What you have now");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Restore" }),
    );

    expect(await screen.findByText(backupErrors.notReplaced.en)).toBeVisible();
    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument(),
    );
    expect(onClose).not.toHaveBeenCalled();
  });

  it("says when the picker does not open, and from where a chosen file came", async () => {
    vi.mocked(controllers.pickBackup)
      .mockResolvedValueOnce({ error: backupErrors.pickerNotOpened })
      .mockResolvedValueOnce(ok({ ...file, computer: "DESK" }));
    vi.mocked(controllers.checkBackup).mockResolvedValue(
      ok({ media: 1, games: 1 }),
    );
    open();
    await click("Choose a file");
    expect(
      await screen.findByText(backupErrors.pickerNotOpened.en),
    ).toBeVisible();

    await click("Choose a file");

    expect(await screen.findByRole("alertdialog")).toHaveTextContent(
      "File, DESK",
    );
  });

  it("says when the backups could not be listed", async () => {
    vi.mocked(controllers.listBackups).mockResolvedValue({
      error: backupErrors.notListed,
    });
    open();

    expect(await screen.findByText(backupErrors.notListed.en)).toBeVisible();
    expect(screen.queryByText("No backups here yet")).not.toBeInTheDocument();
  });

  it("checks one backup at a time, so the answer is about the one that was opened", async () => {
    const first = { ...file, place: "folder" as const, name: "a.db" };
    const second = { ...first, name: "b.db" };
    vi.mocked(controllers.listBackups).mockResolvedValue(ok([first, second]));
    vi.mocked(controllers.getBackupFolder).mockResolvedValue(
      ok({ folder: "D:\\Gone", isThere: false, lastCopyAt: null }),
    );
    let answer = () => {};
    vi.mocked(controllers.checkBackup).mockImplementation(async () => {
      await new Promise<void>((resolve) => (answer = resolve));
      return ok({ media: 1, games: 1 });
    });
    open();
    expect(await screen.findByText(/cannot be seen right now/)).toBeVisible();

    await click("a.db");
    await click("b.db");
    await click("Choose a file");
    answer();

    expect(await screen.findByRole("alertdialog")).toHaveTextContent("a.db");
    expect(controllers.checkBackup).toHaveBeenCalledTimes(1);
    expect(controllers.pickBackup).not.toHaveBeenCalled();
  });
});
