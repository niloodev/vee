import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getItem, updateItem } from "@/core/controllers/items";
import {
  launchGame,
  launcherErrors,
  pickFile,
} from "@/core/controllers/launcher";
import type { IGameItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { ShellPage } from "./ShellPage";

vi.mock("@/core/controllers/items", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getItem: vi.fn(),
  updateItem: vi.fn(),
}));
vi.mock("@/core/controllers/launcher", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  launchGame: vi.fn(),
  pickFile: vi.fn(),
}));

const game = {
  ...itemsSeed.find((item) => item.domain === "games"),
  id: 1,
  uid: "one",
  title: "Alpha",
  status: "installed",
  launcher: "D:\\Games\\alpha.exe",
} as IGameItem;

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const click = (name: string | RegExp) => userEvent.click(button(name));

const openLibrary = async (item: IGameItem) => {
  vi.mocked(getItem).mockResolvedValue({ message: "", payload: item });
  function Load() {
    const { setItems } = useApp();
    return <button onClick={() => setItems([item])}>load</button>;
  }
  render(
    <AppStoreProvider>
      <Load />
      <ShellPage />
    </AppStoreProvider>,
  );
  await click("load");
  await click("Games");
};

beforeEach(() => {
  vi.mocked(pickFile).mockReset();
  vi.mocked(launchGame)
    .mockReset()
    .mockResolvedValue({ message: "", payload: null });
  vi.mocked(updateItem)
    .mockReset()
    .mockImplementation(async (item) => ({ message: "", payload: item }));
});

describe("launching a game", () => {
  it("shows the program and asks before running it for the first time", async () => {
    await openLibrary(game);

    await click("Launch Alpha");
    expect(screen.getByText(game.launcher)).toBeInTheDocument();
    expect(launchGame).not.toHaveBeenCalled();

    await click("Trust and launch");

    expect(launchGame).toHaveBeenCalledWith({
      program: game.launcher,
      args: [],
    });
    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({
        launcherTrusted: true,
        lastPlayed: expect.stringMatching(/^\d{4}-/),
      }),
    );
  });

  it("runs nothing when the person cancels", async () => {
    await openLibrary(game);

    await click("Launch Alpha");
    await click("Cancel");

    expect(launchGame).not.toHaveBeenCalled();
  });

  it("goes straight to the game once it is trusted", async () => {
    await openLibrary({ ...game, launcherTrusted: true });

    await click("Launch Alpha");

    expect(launchGame).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("explains a failure and does not count it as played", async () => {
    vi.mocked(launchGame).mockResolvedValue({
      error: launcherErrors.programNotFound,
    });
    await openLibrary({ ...game, launcherTrusted: true });

    await click("Launch Alpha");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      launcherErrors.programNotFound.en,
    );
    expect(updateItem).not.toHaveBeenCalled();
  });

  it("opens the item when there is nothing to launch", async () => {
    await openLibrary({ ...game, launcher: "" });

    await userEvent.click(
      screen.getAllByRole("button", { name: "Open Alpha" })[1],
    );

    expect(button("Launch game")).toBeDisabled();
  });

  it("asks again when only part of an imported command was edited", async () => {
    await openLibrary({
      ...game,
      gameType: "Emulated",
      emulator: "C:\\cmd.exe",
      launcherArgs: "/c x",
    });
    await userEvent.click(
      screen.getAllByRole("button", { name: "Open Alpha" })[0],
    );

    await click("Edit");
    await userEvent.type(screen.getByLabelText("ROM"), "2");
    await click("Save");
    await click("Launch game");

    expect(await screen.findByText(/cmd\.exe/)).toBeInTheDocument();
    expect(launchGame).not.toHaveBeenCalled();
  });

  it("trusts a launcher chosen by the person in the form", async () => {
    vi.mocked(pickFile).mockResolvedValue({
      message: "",
      payload: "E:\\new.exe",
    });
    await openLibrary({ ...game, launcher: "" });
    await userEvent.click(
      screen.getAllByRole("button", { name: "Open Alpha" })[0],
    );

    await click("Edit");
    await click("Browse for Launcher");
    await click("Save");

    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({
        launcher: "E:\\new.exe",
        launcherTrusted: true,
      }),
    );
  });

  it("does not trust an imported launcher because another field was edited", async () => {
    await openLibrary(game);
    await userEvent.click(
      screen.getAllByRole("button", { name: "Open Alpha" })[0],
    );

    await click("Edit");
    await userEvent.type(screen.getByLabelText("Platform"), "!");
    await click("Save");

    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({ launcherTrusted: false }),
    );
  });
});
