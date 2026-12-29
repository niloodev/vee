import { toast, Toaster } from "@niloodev/frog-ui";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { deleteItem, getItem, updateItem } from "@/core/controllers/items";
import {
  installedErrors,
  listInstalledGames,
  pickProgram,
  readProgramImages,
} from "@/core/controllers/installed";
import { launchGame, launcherErrors } from "@/core/controllers/launcher";
import {
  forgetShortcuts,
  listenPlayRequests,
  shortcutErrors,
  takePlayRequest,
} from "@/core/controllers/shortcuts";
import { showWindow } from "@/core/controllers/tray";
import type { IGameItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import { untranslated } from "@/shared/i18n";

import { ShellPage } from "./ShellPage";

vi.mock("@/core/controllers/items", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  deleteItem: vi.fn(),
  getItem: vi.fn(),
  updateItem: vi.fn(),
}));
vi.mock("@/core/controllers/launcher", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  launchGame: vi.fn(),
}));
vi.mock("@/core/controllers/shortcuts", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  forgetShortcuts: vi.fn(),
  listenPlayRequests: vi.fn(),
  takePlayRequest: vi.fn(),
}));
vi.mock("@/core/controllers/tray", () => ({ showWindow: vi.fn() }));
vi.mock("@/core/controllers/installed", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listInstalledGames: vi.fn(),
  pickProgram: vi.fn(),
  readProgramImages: vi.fn(),
}));
vi.mock("@/shared/utils", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  readDataUrl: async (source: string) => source,
}));

const game = {
  ...itemsSeed.find((item) => item.domain === "games"),
  id: 1,
  uid: "one",
  title: "Alpha",
  status: "installed",
  launcher: "D:\\Games\\alpha.exe",
} as IGameItem;

const ICON = "data:image/png;base64,AAAA";
const OTHER_ICON = "data:image/png;base64,BBBB";
const images = (icon: string | null, cover: string | null = null) => ({
  message: "",
  payload: { icon, cover },
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const click = (name: string | RegExp) => userEvent.click(button(name));
const iconFilled = () =>
  within(screen.getByRole("group", { name: "Icon" })).findByRole("button", {
    name: /Remove/,
  });

const loadItems = async (item: IGameItem, isFollowed = false) => {
  vi.mocked(getItem).mockResolvedValue({ message: "", payload: item });
  function Load() {
    const { setItems, setOutsideLinks, openAccountModal } = useApp();
    return (
      <>
        <button onClick={() => setItems([item])}>load</button>
        <button
          onClick={() =>
            setOutsideLinks({
              one: { label: untranslated("Steam"), open: async () => null },
            })
          }
        >
          follow
        </button>
        <button onClick={() => openAccountModal()}>settings</button>
      </>
    );
  }
  render(
    <AppStoreProvider>
      <Load />
      <ShellPage />
      <Toaster />
    </AppStoreProvider>,
  );
  if (isFollowed) await click("follow");
  await click("load");
};
const openLibrary = async (item: IGameItem) => {
  await loadItems(item);
  await userEvent.click(screen.getByRole("radio", { name: "Games" }));
};

beforeEach(() => {
  vi.mocked(listenPlayRequests)
    .mockReset()
    .mockResolvedValue({ message: "", payload: () => {} });
  vi.mocked(takePlayRequest)
    .mockReset()
    .mockResolvedValue({ message: "", payload: null });
  vi.mocked(showWindow)
    .mockReset()
    .mockResolvedValue({ message: "", payload: null });
  vi.mocked(listInstalledGames).mockReset();
  vi.mocked(pickProgram).mockReset();
  vi.mocked(readProgramImages).mockReset().mockResolvedValue(images(null));
  vi.mocked(launchGame)
    .mockReset()
    .mockResolvedValue({ message: "", payload: null });
  vi.mocked(updateItem)
    .mockReset()
    .mockImplementation(async (item) => ({ message: "", payload: item }));
});

describe("a game asked for by a Windows shortcut", () => {
  const ask = (uid: string) =>
    vi
      .mocked(takePlayRequest)
      .mockResolvedValueOnce({ message: "", payload: uid });

  it("opens without showing the window", async () => {
    ask("one");
    await loadItems({ ...game, launcherTrusted: true });

    await vi.waitFor(() =>
      expect(updateItem).toHaveBeenCalledWith(
        expect.objectContaining({ lastPlayed: expect.any(String) }),
      ),
    );
    expect(launchGame).toHaveBeenCalledTimes(1);
    expect(showWindow).not.toHaveBeenCalled();
  });

  it("brings the window to ask about a program that was not confirmed", async () => {
    ask("one");
    await loadItems(game);

    await vi.waitFor(() => expect(showWindow).toHaveBeenCalled());
    expect(button("Trust and launch")).toBeInTheDocument();
    expect(launchGame).not.toHaveBeenCalled();
  });

  it.each([
    ["is gone", "other", {}, /not in the library anymore/],
    ["has no launcher", "one", { launcher: "" }, /has no launcher/],
    ["is not installed", "one", { status: "uninstalled" }, /not installed/],
    ["is archived", "one", { status: "archived" }, /is archived/],
  ] as const)(
    "brings the window to explain when the game %s",
    async (_reason, uid, change, text) => {
      ask(uid);
      await loadItems({ ...game, launcherTrusted: true, ...change });

      await vi.waitFor(() => expect(showWindow).toHaveBeenCalled());
      expect(screen.getByRole("alert")).toHaveTextContent(text);
      expect(launchGame).not.toHaveBeenCalled();
    },
  );

  it("brings the window when the game does not open", async () => {
    vi.mocked(launchGame).mockResolvedValue({
      error: launcherErrors.programNotFound,
    });
    ask("one");
    await loadItems({ ...game, launcherTrusted: true });

    await vi.waitFor(() => expect(showWindow).toHaveBeenCalled());
    expect(screen.getByRole("alert")).toHaveTextContent(
      launcherErrors.programNotFound.en,
    );
  });
});

describe("deleting a game", () => {
  it("says when Windows kept its shortcut", async () => {
    vi.mocked(deleteItem).mockResolvedValue({ message: "", payload: 1 });
    vi.mocked(forgetShortcuts).mockResolvedValue({
      error: shortcutErrors.notRemoved,
    });
    await openLibrary(game);
    fireEvent.contextMenu(screen.getAllByText("Alpha")[0]);
    await userEvent.click(screen.getByRole("menuitem", { name: /Delete/ }));
    await userEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: /Delete/,
      }),
    );

    expect(
      await screen.findByText(shortcutErrors.notRemoved.en),
    ).toBeInTheDocument();
    expect(forgetShortcuts).toHaveBeenCalledExactlyOnceWith("one");
    act(() => toast.dismiss());
  });
});

describe("a game that did not open", () => {
  const askLater = async () => {
    vi.mocked(takePlayRequest).mockResolvedValueOnce({
      message: "",
      payload: "one",
    });
    await act(async () => vi.mocked(listenPlayRequests).mock.lastCall?.[0]());
    await screen.findByText(/is archived|as not installed/);
  };

  it("does not offer to leave what is being written", async () => {
    await loadItems({ ...game, status: "archived" });
    await userEvent.click(
      screen.getAllByRole("button", { name: /^New title|^Add title/ })[0],
    );
    await userEvent.type(screen.getByLabelText("Title"), "Draft");
    await askLater();

    expect(screen.queryByRole("button", { name: "See the game" })).toBeNull();
    await userEvent.click(
      screen.getAllByRole("button", { name: "Close" }).at(-1)!,
    );
    expect(screen.getByLabelText("Title")).toHaveValue("Draft");
  });

  it("does not offer to leave the settings either", async () => {
    await loadItems({ ...game, status: "archived" });
    await click("settings");
    await askLater();

    expect(screen.queryByRole("button", { name: "See the game" })).toBeNull();
  });

  it("says that the status of a followed game changes by itself", async () => {
    vi.mocked(takePlayRequest).mockResolvedValueOnce({
      message: "",
      payload: "one",
    });
    await loadItems({ ...game, status: "uninstalled" }, true);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Vee changes the status/,
    );
  });

  it.each([/shortcuts/i, /Delete/])(
    "closes the dialog of the menu entry %s before showing the game",
    async (entry) => {
      await openLibrary({ ...game, status: "uninstalled" });
      fireEvent.contextMenu(screen.getAllByText("Alpha")[0]);
      await userEvent.click(screen.getByRole("menuitem", { name: entry }));
      await askLater();
      await click("See the game");

      expect(
        screen.getByRole("heading", { level: 1, name: "Alpha" }),
      ).toBeVisible();
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(screen.queryByRole("alertdialog")).toBeNull();
    },
  );

  it("can be seen from the explanation, on any screen", async () => {
    vi.mocked(takePlayRequest).mockResolvedValueOnce({
      message: "",
      payload: "one",
    });
    await loadItems({ ...game, status: "archived" });
    await click("See the game");

    expect(
      screen.getByRole("heading", { level: 1, name: "Alpha" }),
    ).toBeVisible();
    expect(screen.getByRole("radio", { name: "Games" })).toBeChecked();
    expect(screen.queryByRole("alert")).toBeNull();
  });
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
      uid: "one",
    });
    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({
        launcherTrusted: true,
        lastPlayed: expect.stringMatching(/^\d{4}-/),
      }),
    );
  });

  it.each([
    ["the library", async () => {}],
    [
      "the page of the item",
      () =>
        userEvent.click(screen.getAllByRole("button", { name: "Alpha" })[0]),
    ],
  ])("asks before running it from the menu of %s too", async (_place, go) => {
    await openLibrary(game);
    await go();

    fireEvent.contextMenu(screen.getAllByText("Alpha")[0]);
    await userEvent.click(screen.getByRole("menuitem", { name: "Launch" }));

    expect(button("Trust and launch")).toBeInTheDocument();
    expect(launchGame).not.toHaveBeenCalled();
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
    expect(document.querySelector("dialog[open]")).toBeNull();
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

    const featured = screen.getByRole("region", { name: "Jump back in" });
    expect(
      within(featured).queryByRole("button", { name: /^Launch/ }),
    ).toBeNull();

    await userEvent.click(
      within(featured).getByRole("button", { name: "Alpha" }),
    );

    expect(button("Launch game")).toBeDisabled();
    const heading = screen.getByRole("heading", { level: 1, name: "Alpha" });
    expect(
      within(heading.parentElement!).getByText(
        `${game.platform} · ${game.year}`,
      ),
    ).toBeInTheDocument();
  });

  it("asks again when only part of an imported command was edited", async () => {
    await openLibrary({
      ...game,
      launcher: "C:\\cmd.exe",
      launcherArgs: "/c x",
    });
    await userEvent.click(screen.getAllByRole("button", { name: "Alpha" })[0]);

    await click("Edit");
    await userEvent.type(screen.getByLabelText("Arguments"), "2");
    await click("Save");
    await click("Launch game");

    expect(
      within(await screen.findByRole("dialog")).getByText("C:\\cmd.exe /c x2"),
    ).toBeInTheDocument();
    expect(launchGame).not.toHaveBeenCalled();
  });

  it.each([
    ["trusts a program chosen in the form", "", true],
    ["asks before running the arguments of a shortcut", "/c calc", false],
  ])("%s", async (_name, args, launcherTrusted) => {
    vi.mocked(pickProgram).mockResolvedValue({
      message: "",
      payload: { program: "E:\\new.exe", args },
    });
    await openLibrary({ ...game, launcher: "" });
    await userEvent.click(screen.getAllByRole("button", { name: "Alpha" })[0]);

    await click("Edit");
    await click("Browse for Launcher");
    await click("Save");

    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({
        launcher: "E:\\new.exe",
        launcherArgs: args,
        launcherTrusted,
      }),
    );
  });

  it("does not trust an imported launcher because another field was edited", async () => {
    await openLibrary(game);
    await userEvent.click(screen.getAllByRole("button", { name: "Alpha" })[0]);

    await click("Edit");
    await userEvent.type(screen.getByLabelText("Platform"), "!");
    await click("Save");

    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({ launcherTrusted: false }),
    );
  });
});

describe("choosing an installed game", () => {
  const installed = (name: string, program: string) => ({
    name,
    source: "steam" as const,
    program,
    args: "",
  });
  const edit = async (item: Partial<IGameItem>) => {
    await openLibrary({ ...game, launcher: "", ...item });
    await userEvent.click(screen.getAllByRole("button", { name: "Alpha" })[0]);
    await click("Edit");
  };
  const choose = async (name: RegExp) => {
    await click("Choose an installed game");
    await userEvent.click(await screen.findByRole("button", { name }));
  };

  beforeEach(() => {
    vi.mocked(listInstalledGames).mockResolvedValue({
      message: "",
      payload: [
        installed("Celeste", "steam://rungameid/504230"),
        installed("Portal", "steam://rungameid/400"),
      ],
    });
  });

  it("fills the launcher, the icon and the cover", async () => {
    vi.mocked(readProgramImages).mockResolvedValue(images(ICON, OTHER_ICON));
    await edit({ icon: "", cover: "" });

    await choose(/^Celeste/);
    expect(await iconFilled()).toBeEnabled();
    await click("Save");

    expect(readProgramImages).toHaveBeenCalledWith("steam://rungameid/504230");
    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Alpha",
        launcher: "steam://rungameid/504230",
        icon: ICON,
        cover: OTHER_ICON,
      }),
    );
  });

  it("keeps the icon the person chose, until asked for the one of the program", async () => {
    vi.mocked(readProgramImages).mockResolvedValue(images(ICON));
    await edit({ icon: OTHER_ICON });

    await choose(/^Celeste/);
    await click("Save");
    expect(updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ icon: OTHER_ICON }),
    );

    await click("Edit");
    await userEvent.type(screen.getByLabelText("Launcher"), "steam://run/1");
    await click("Icon from program");
    await click("Save");
    expect(updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ icon: ICON }),
    );
  });

  it("ignores the images of a program that was replaced meanwhile", async () => {
    const first = Promise.withResolvers<ReturnType<typeof images>>();
    vi.mocked(readProgramImages)
      .mockReturnValueOnce(first.promise)
      .mockResolvedValueOnce(images(OTHER_ICON));
    await edit({ icon: "" });

    await choose(/^Celeste/);
    await choose(/^Portal/);
    await iconFilled();
    await act(async () => first.resolve(images(ICON)));
    await click("Save");

    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({
        launcher: "steam://rungameid/400",
        icon: OTHER_ICON,
      }),
    );
  });

  it("waits for the images before saving, and says when they cannot be read", async () => {
    const reading = Promise.withResolvers<{
      error: typeof installedErrors.imagesNotRead;
    }>();
    vi.mocked(readProgramImages)
      .mockResolvedValueOnce(images(ICON))
      .mockReturnValueOnce(reading.promise);
    await edit({ icon: "" });
    await choose(/^Celeste/);
    await iconFilled();

    await choose(/^Portal/);
    expect(button("Save")).toBeDisabled();
    await act(async () =>
      reading.resolve({ error: installedErrors.imagesNotRead }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      installedErrors.imagesNotRead.en,
    );
    await click("Save");
    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({ launcher: "steam://rungameid/400", icon: "" }),
    );
  });

  it("forgets the icon being read when another program is chosen", async () => {
    const late = Promise.withResolvers<ReturnType<typeof images>>();
    vi.mocked(readProgramImages)
      .mockReturnValueOnce(late.promise)
      .mockResolvedValueOnce(images(null));
    await edit({ launcher: "D:\\Games\\alpha.exe", icon: "" });

    await click("Icon from program");
    await choose(/^Portal/);
    await act(async () => late.resolve(images(ICON)));
    await click("Save");

    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({ icon: "" }),
    );
  });

  it("does not carry the arguments of a saved game to another program", async () => {
    await edit({
      launcher: "D:\\Games\\alpha.exe",
      launcherArgs: "-old",
    });

    await choose(/^Portal/);
    await click("Save");

    expect(updateItem).toHaveBeenCalledWith(
      expect.objectContaining({ launcherArgs: "" }),
    );
  });

  it("takes the icon of the program from the menu of the field", async () => {
    vi.mocked(readProgramImages).mockResolvedValue(images(ICON));
    await edit({ launcher: "D:\\Games\\alpha.exe", icon: "" });

    fireEvent.contextMenu(screen.getByRole("group", { name: "Icon" }));
    expect(screen.getByRole("menuitem", { name: "Search icon" })).toBeVisible();
    await userEvent.click(
      screen.getByRole("menuitem", { name: "Icon from program" }),
    );

    expect(await iconFilled()).toBeEnabled();
  });

  it("explains when the program has no icon", async () => {
    await edit({ launcher: "D:\\Games\\alpha.exe" });

    await click("Icon from program");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This program has no icon",
    );
  });

  it("searches, and says when there is nothing", async () => {
    await edit({});
    await click("Choose an installed game");
    const search = await screen.findByRole("searchbox", { name: "Search" });

    await userEvent.type(search, "port");
    expect(screen.getByRole("button", { name: /^Portal/ })).toBeEnabled();
    expect(
      screen.queryByRole("button", { name: /^Celeste/ }),
    ).not.toBeInTheDocument();

    await userEvent.type(search, "zzz");
    expect(screen.getByText("Nothing found")).toBeInTheDocument();
  });

  it("explains a list that failed and tries again", async () => {
    vi.mocked(listInstalledGames).mockResolvedValueOnce({
      error: installedErrors.gamesNotListed,
    });
    await edit({});
    await click("Choose an installed game");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      installedErrors.gamesNotListed.en,
    );
    await click("Try again");
    expect(
      await screen.findByRole("button", { name: /^Celeste/ }),
    ).toBeEnabled();
  });
});
