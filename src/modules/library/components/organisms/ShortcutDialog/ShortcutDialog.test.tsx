import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createShortcut,
  getShortcutPlaces,
  pinToTaskbar,
  removeShortcut,
  shortcutErrors,
} from "@/core/controllers/shortcuts";
import type { IGameItem } from "@/core/models/items";
import type { Pinned } from "@/core/models/shortcuts";
import { createBlankItem } from "@/modules/library/rules";

import { ShortcutDialog } from "./ShortcutDialog";

vi.mock("@/core/controllers/shortcuts", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createShortcut: vi.fn(),
  getShortcutPlaces: vi.fn(),
  pinToTaskbar: vi.fn(),
  removeShortcut: vi.fn(),
}));

const game = {
  ...createBlankItem("games"),
  uid: "one",
  title: "Alpha",
  status: "installed",
  launcher: "C:\\alpha.exe",
} as IGameItem;

const none = { desktop: false, startMenu: false, taskbar: false };
const done = <T,>(payload: T) => ({ message: "", payload });

const show = async (places = none) => {
  vi.mocked(getShortcutPlaces).mockResolvedValue(done(places));
  render(<ShortcutDialog game={game} onClose={() => {}} />);
  await screen.findByRole("switch", { name: "Desktop" });
};
const toggle = (name: string) => screen.getByRole("switch", { name });
const pin = () =>
  userEvent.click(screen.getByRole("button", { name: "Pin to taskbar" }));

beforeEach(() => {
  vi.mocked(createShortcut).mockReset();
  vi.mocked(removeShortcut).mockReset();
  vi.mocked(pinToTaskbar).mockReset();
  vi.mocked(getShortcutPlaces).mockReset();
});

describe("ShortcutDialog", () => {
  it("shows where the game has a shortcut now", async () => {
    await show({ desktop: true, startMenu: false, taskbar: true });

    expect(toggle("Desktop")).toBeChecked();
    expect(toggle("Start menu")).not.toBeChecked();
    expect(screen.getByText("Pinned")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Pin to taskbar" })).toBeNull();
  });

  it("creates and removes at once", async () => {
    await show();
    vi.mocked(createShortcut).mockResolvedValue(
      done({ ...none, desktop: true }),
    );
    await userEvent.click(toggle("Desktop"));

    expect(toggle("Desktop")).toBeChecked();
    expect(createShortcut).toHaveBeenCalledWith("desktop", {
      uid: "one",
      title: "Alpha",
      icons: [],
    });

    vi.mocked(removeShortcut).mockResolvedValue(done(none));
    await userEvent.click(toggle("Desktop"));

    expect(toggle("Desktop")).not.toBeChecked();
    expect(removeShortcut).toHaveBeenCalledWith("desktop", "one");
  });

  it("does both changes, in order, when one comes right after the other", async () => {
    await show();
    vi.mocked(createShortcut)
      .mockResolvedValueOnce(done({ ...none, desktop: true }))
      .mockResolvedValueOnce(done({ ...none, desktop: true, startMenu: true }));
    fireEvent.click(toggle("Desktop"));
    fireEvent.click(toggle("Start menu"));

    await vi.waitFor(() => expect(toggle("Start menu")).toBeChecked());
    expect(toggle("Desktop")).toBeChecked();
    expect(
      vi.mocked(createShortcut).mock.calls.map(([place]) => place),
    ).toEqual(["desktop", "startMenu"]);
  });

  it("warns that a game that cannot be played only gets an explanation", async () => {
    vi.mocked(getShortcutPlaces).mockResolvedValue(done(none));
    render(
      <ShortcutDialog
        game={{ ...game, status: "archived" }}
        onClose={() => {}}
      />,
    );
    expect(await screen.findByText(/a shortcut only shows why/)).toBeVisible();
  });

  it("keeps the switch as it was when Windows refuses", async () => {
    await show();
    vi.mocked(createShortcut).mockResolvedValue({
      error: shortcutErrors.notSaved,
    });
    await userEvent.click(toggle("Desktop"));

    expect(await screen.findByText(shortcutErrors.notSaved.en)).toBeVisible();
    expect(toggle("Desktop")).not.toBeChecked();
  });

  it("says it again when Windows refuses twice", async () => {
    await show();
    vi.mocked(createShortcut).mockResolvedValue({
      error: shortcutErrors.notSaved,
    });
    await userEvent.click(toggle("Desktop"));
    expect(await screen.findByRole("alert")).toBeVisible();

    const answer =
      Promise.withResolvers<Awaited<ReturnType<typeof createShortcut>>>();
    vi.mocked(createShortcut).mockReturnValue(answer.promise);
    await userEvent.click(toggle("Desktop"));
    expect(screen.queryByRole("alert")).toBeNull();

    answer.resolve({ error: shortcutErrors.notSaved });
    expect(await screen.findByRole("alert")).toBeVisible();
  });

  it("tries again when the shortcuts could not be read", async () => {
    vi.mocked(getShortcutPlaces)
      .mockResolvedValueOnce({ error: shortcutErrors.notRead })
      .mockResolvedValue(done(none));
    render(<ShortcutDialog game={game} onClose={() => {}} />);

    await userEvent.click(
      await screen.findByRole("button", { name: "Try again" }),
    );
    expect(
      await screen.findByRole("switch", { name: "Desktop" }),
    ).toBeVisible();
    expect(screen.queryByText(shortcutErrors.notRead.en)).toBeNull();
    expect(toggle("Desktop")).toHaveFocus();
  });

  it("waits for the answer to Windows, and then says it is pinned", async () => {
    await show();
    let answer: (pinned: { message: string; payload: Pinned }) => void;
    vi.mocked(createShortcut).mockResolvedValue(
      done({ ...none, startMenu: true }),
    );
    vi.mocked(pinToTaskbar).mockReturnValue(
      new Promise((resolve) => (answer = resolve)),
    );
    await pin();
    expect(
      await screen.findByText("Waiting for Windows. If it asks, answer it."),
    ).toBeVisible();

    expect(toggle("Desktop")).toBeDisabled();

    answer!(done("yes"));
    expect(await screen.findByText("Pinned")).toBeVisible();
    expect(toggle("Desktop")).toBeEnabled();
    expect(document.activeElement).toHaveTextContent(/Taskbar.*It is pinned/);
  });

  it.each([
    ["no", /Windows did not pin it/],
    ["unavailable", /Windows did not ask/],
  ] as const)(
    "shows the way by hand when the answer is %s",
    async (pinned, note) => {
      await show();
      vi.mocked(createShortcut).mockResolvedValue(
        done({ ...none, startMenu: true }),
      );
      vi.mocked(pinToTaskbar).mockResolvedValue(done(pinned));
      await pin();

      expect(await screen.findByText(note)).toBeVisible();
      expect(
        screen.getByRole("button", { name: "Pin to taskbar" }),
      ).toBeEnabled();
    },
  );
});
