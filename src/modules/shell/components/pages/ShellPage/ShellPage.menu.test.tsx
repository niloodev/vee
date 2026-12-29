import { toast, Toaster } from "@niloodev/frog-ui";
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

import * as controllers from "@/core/controllers/items";
import { addProgress } from "@/core/controllers/progress";
import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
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

vi.mock("@/core/controllers/progress", () => ({
  addProgress: vi.fn(async () => ({ message: "", payload: undefined })),
  getMonthMinutes: vi.fn(async () => ({ message: "", payload: 0 })),
}));

const media = { ...itemsSeed[0], status: "backlog" } as IMediaItem;
const game = {
  ...(itemsSeed.at(-1) as IGameItem),
  id: 9,
  title: "Delta",
  status: "installed",
} as IGameItem;
const titles = ["Alpha", "Beta", "Gamma"].map((title, index): IItem => ({
  ...media,
  id: index + 1,
  uid: title,
  title,
}));

const LAST_EPISODE = {
  type: "Series",
  unit: "eps",
  status: "watching",
  value: 9,
  total: 10,
  epMinute: 0,
  epDuration: 30,
} as const;

const stored = new Map<number, IItem>();

function Controls() {
  const { setItems, ui } = useApp();
  return (
    <>
      <button onClick={() => setItems([...titles, game])}>load</button>
      <button onClick={() => setItems([...stored.values()])}>reload</button>
      {ui.accountModalOpen && <p>settings open</p>}
    </>
  );
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const click = (name: string | RegExp) => userEvent.click(button(name));
const card = (title: string) => button(new RegExp(`^${title}$`));
const choose = (name: string | RegExp, role = "menuitem") =>
  userEvent.click(screen.getByRole(role, { name }));
const menu = (name: string) => screen.getByRole("menu", { name });

beforeEach(async () => {
  toast.dismiss();
  stored.clear();
  [...titles, game].forEach((item) => stored.set(item.id!, item));
  vi.mocked(controllers.getItem).mockImplementation(async (id) => ({
    message: "",
    payload: stored.get(id)!,
  }));
  vi.mocked(controllers.updateItem).mockImplementation(async (item) => {
    stored.set(item.id!, item);
    return { message: "", payload: item };
  });
  vi.mocked(controllers.deleteItem).mockResolvedValue({
    message: "",
    payload: undefined,
  } as never);
  render(
    <AppStoreProvider>
      <Controls />
      <ShellPage />
      <Toaster />
    </AppStoreProvider>,
  );
  await click("load");
});

describe("the menu of an item", () => {
  it("is the same from a right click and from the button of the card", async () => {
    fireEvent.contextMenu(card("Beta"));
    const fromClick = menu("Beta").textContent;
    await userEvent.keyboard("{Escape}");

    await click("Actions for Beta");

    expect(menu("Beta").textContent).toBe(fromClick);
  });

  it("opens from any cell of the list, and its button does not open the row", async () => {
    await userEvent.click(screen.getByRole("radio", { name: "List view" }));
    const row = button(/^(?!Actions).*Beta/).closest("tr")!;

    fireEvent.contextMenu(within(row).getByText("Backlog"));
    expect(menu("Beta")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");

    await click("Actions for Beta");
    await userEvent.click(within(menu("Beta")).getByText("Status"));
    expect(
      screen.queryByRole("heading", { level: 1, name: "Beta" }),
    ).toBeNull();
  });

  it("changes the status and keeps the focus on the card", async () => {
    fireEvent.contextMenu(card("Beta"));
    await choose("Dropped", "menuitemradio");

    await waitFor(() =>
      expect(stored.get(2)).toMatchObject({ status: "dropped" }),
    );
    expect(card("Beta")).toHaveFocus();
    expect((await screen.findAllByText("Status: Dropped"))[0]).toBeVisible();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("gives a rating from the card", async () => {
    fireEvent.contextMenu(card("Beta"));
    await choose("Your rating");
    await choose("3.5 of 5", "menuitemradio");

    await waitFor(() => expect(stored.get(2)).toMatchObject({ rating: 3.5 }));
    expect((await screen.findAllByText("Rating: 3.5 of 5"))[0]).toBeVisible();
    expect(card("Beta")).toHaveFocus();
  });

  it("offers a way back when a rating takes the card out of the filter", async () => {
    await click("Filters");
    const least = screen.getByRole("group", { name: "Minimum rating" });
    await userEvent.click(
      within(least).getByRole("radio", { name: "3.5 of 5" }),
    );
    fireEvent.contextMenu(card("Beta"));
    await choose("Your rating");
    await choose("2.5 of 5", "menuitemradio");
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Beta" })).toBeNull(),
    );

    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));

    await waitFor(() => expect(card("Beta")).toBeInTheDocument());
    expect(stored.get(2)).toMatchObject({ rating: media.rating });
  });

  it("offers a way back when a new status takes the card off the screen", async () => {
    await click("Backlog3");
    fireEvent.contextMenu(card("Beta"));
    await choose("Completed", "menuitemradio");
    await waitFor(() => expect(card("Gamma")).toHaveFocus());

    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));

    await waitFor(() => expect(card("Beta")).toHaveFocus());
    expect(stored.get(2)).toMatchObject({ status: "backlog" });
  });

  it("does not take back a status that changed again since", async () => {
    fireEvent.contextMenu(card("Beta"));
    await choose("Archive");
    const undo = await screen.findByRole("button", { name: "Undo" });
    stored.set(2, { ...media, id: 2, title: "Beta", status: "completed" });

    await userEvent.click(undo);

    await waitFor(() => expect(card("Beta")).toBeInTheDocument());
    expect(stored.get(2)).toMatchObject({ status: "completed" });
  });

  it("keeps to one notice when the domain changes in between", async () => {
    fireEvent.contextMenu(card("Beta"));
    await choose("Archive");
    await screen.findByRole("button", { name: "Undo" });

    await userEvent.click(screen.getByRole("radio", { name: "Games" }));
    fireEvent.contextMenu(screen.getAllByText("Delta").at(-1)!);
    await choose("Archive");

    await waitFor(() => expect(stored.get(9)?.status).toBe("archived"));
    await waitFor(() =>
      expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(1),
    );
  });

  it("finishes the last episode, and takes it all back", async () => {
    stored.set(2, {
      ...titles[1],
      ...LAST_EPISODE,
    } as IMediaItem);
    await click("reload");
    await click("Watching1");
    fireEvent.contextMenu(card("Beta"));
    await choose("Finish episode 10");
    await waitFor(() =>
      expect(stored.get(2)).toMatchObject({ value: 10, status: "completed" }),
    );
    expect(addProgress).toHaveBeenLastCalledWith({
      itemUid: "Beta",
      minutes: 30,
    });

    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));

    await waitFor(() => expect(stored.get(2)).toMatchObject(LAST_EPISODE));
    expect(addProgress).toHaveBeenLastCalledWith({
      itemUid: "Beta",
      minutes: -30,
    });
  });

  it("says when the undo or the minutes could not be saved", async () => {
    fireEvent.contextMenu(card("Beta"));
    await choose("Archive");
    const undo = await screen.findByRole("button", { name: "Undo" });
    vi.mocked(controllers.updateItem).mockResolvedValueOnce({
      error: untranslated("Could not save the item"),
    });
    await userEvent.click(undo);

    expect(
      (await screen.findAllByText("Could not save the item")).length,
    ).toBeGreaterThan(0);
    expect(stored.get(2)).toMatchObject({ status: "archived" });

    stored.set(1, { ...titles[0], ...LAST_EPISODE } as IMediaItem);
    await click("reload");
    await click("Watching1");
    vi.mocked(addProgress).mockResolvedValueOnce({
      error: untranslated("Could not record the minutes"),
    });
    fireEvent.contextMenu(card("Alpha"));
    await choose("Finish episode 10");

    expect(
      (await screen.findAllByText("Could not record the minutes")).length,
    ).toBeGreaterThan(0);
  });

  it("restores from Archived with a way back", async () => {
    stored.set(2, {
      ...media,
      id: 2,
      title: "Beta",
      status: "archived",
      prevStatus: "dropped",
    });
    await click("reload");
    await click("Archived1");
    fireEvent.contextMenu(card("Beta"));
    await choose("Restore");
    await waitFor(() => expect(stored.get(2)?.status).toBe("dropped"));

    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));

    await waitFor(() =>
      expect(stored.get(2)).toMatchObject({
        status: "archived",
        prevStatus: "dropped",
      }),
    );
  });

  it("says when an item could not be deleted, and keeps it", async () => {
    vi.mocked(controllers.deleteItem).mockResolvedValue({
      error: untranslated("Could not delete the item"),
    });

    fireEvent.contextMenu(card("Beta"));
    await choose("Delete");
    await click("Delete");

    expect(
      (await screen.findAllByText("Could not delete the item")).length,
    ).toBeGreaterThan(0);
    expect(card("Beta")).toBeInTheDocument();
  });

  it("shows only the last notice, so one with Undo never hides an error", async () => {
    for (const title of ["Alpha", "Beta"]) {
      fireEvent.contextMenu(card(title));
      await choose("Archive");
      await waitFor(() =>
        expect(screen.queryByRole("button", { name: title })).toBeNull(),
      );
    }

    await waitFor(() =>
      expect(screen.getAllByRole("button", { name: "Undo" })).toHaveLength(1),
    );
    await click("Undo");

    await waitFor(() => expect(card("Beta")).toBeInTheDocument());
    expect(stored.get(1)).toMatchObject({ status: "archived" });
  });

  it("gives the focus back to the button it was opened from", async () => {
    const more = button("Actions for Beta");
    more.focus();
    fireEvent.contextMenu(more);

    await userEvent.keyboard("{Escape}");

    expect(more).toHaveFocus();
  });

  it("archives with a way back, and moves the focus to the next card", async () => {
    fireEvent.contextMenu(card("Beta"));
    await choose("Archive");

    await waitFor(() => expect(card("Gamma")).toHaveFocus());
    expect(screen.queryByRole("button", { name: /^Beta$/ })).toBeNull();

    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));

    await waitFor(() => expect(card("Beta")).toHaveFocus());
    expect(stored.get(2)).toMatchObject({ status: "backlog" });
  });

  it("deletes only after asking, and moves the focus", async () => {
    fireEvent.contextMenu(card("Gamma"));
    await choose("Delete");
    expect(screen.getByRole("alertdialog")).toHaveTextContent("Gamma");
    expect(controllers.deleteItem).not.toHaveBeenCalled();

    await click("Delete");

    await waitFor(() => expect(card("Beta")).toHaveFocus());
    expect(controllers.deleteItem).toHaveBeenCalledWith(3);
  });

  it("gives the focus to the page title when no card is left", async () => {
    await click("Watching0");
    act(() => {
      stored.set(1, { ...media, id: 1, title: "Alpha", status: "watching" });
    });
    await click("Library3");
    fireEvent.contextMenu(card("Alpha"));
    await choose("Watching", "menuitemradio");
    await click("Watching1");
    await waitFor(() => expect(card("Alpha")).toBeInTheDocument());

    fireEvent.contextMenu(card("Alpha"));
    await choose("Backlog", "menuitemradio");

    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1 })).toHaveFocus(),
    );
  });

  it("says when a change could not be saved", async () => {
    vi.mocked(controllers.updateItem).mockResolvedValue({
      error: untranslated("Could not save the item"),
    });

    fireEvent.contextMenu(card("Beta"));
    await choose("Archive");

    expect(
      (await screen.findAllByText("Could not save the item")).length,
    ).toBeGreaterThan(0);
    expect(card("Beta")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });
});

describe("the menu of the page of an item", () => {
  beforeEach(async () => {
    await userEvent.click(card("Beta"));
  });

  const title = () => screen.queryByRole("heading", { level: 1, name: "Beta" });

  it("closes with Escape and leaves the page open", async () => {
    fireEvent.contextMenu(title()!);
    expect(menu("Beta")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).toBeNull();
    expect(title()).toBeInTheDocument();
  });

  it("ignores an Escape that something else already used", () => {
    const event = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    });
    event.preventDefault();

    act(() => void document.body.dispatchEvent(event));

    expect(title()).toBeInTheDocument();
  });

  it("gives the focus to the page title after deleting", async () => {
    fireEvent.contextMenu(title()!);
    await choose("Delete");
    const question = screen.getByRole("alertdialog");
    await userEvent.click(
      within(question).getByRole("button", { name: "Delete" }),
    );

    await waitFor(() => expect(title()).toBeNull());
    await waitFor(() =>
      expect(screen.getByRole("heading", { level: 1 })).toHaveFocus(),
    );
  });

  it("gives a rating from the menu of the page", async () => {
    fireEvent.contextMenu(title()!);
    await choose("Your rating");
    await choose("4.5 of 5", "menuitemradio");

    await waitFor(() => expect(stored.get(2)).toMatchObject({ rating: 4.5 }));
    expect(screen.getByRole("radio", { name: "4.5 of 5" })).toBeChecked();
  });

  it("goes back to the library", async () => {
    fireEvent.contextMenu(title()!);
    await choose(/^Back to Media/);

    expect(title()).toBeNull();
    expect(card("Beta")).toHaveFocus();
  });

  it("has a menu of its own on the cover", async () => {
    fireEvent.contextMenu(button(/^(Change|Upload) cover$/));
    await choose("Search cover");

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});

describe("the menu of the library", () => {
  const openMenu = () =>
    fireEvent.contextMenu(screen.getByRole("heading", { level: 1 }));

  it("changes the view and the order", async () => {
    openMenu();
    await choose("List view", "menuitemradio");
    expect(screen.getByRole("table", { name: "Titles" })).toBeInTheDocument();

    openMenu();
    await choose("Sort by");
    await choose("A to Z", "menuitemradio");
    expect(screen.getByLabelText("Sort by")).toHaveValue("title");
  });

  it("clears a search only when there is one", async () => {
    openMenu();
    expect(
      screen.queryByRole("menuitem", { name: "Clear search and filters" }),
    ).toBeNull();
    await userEvent.keyboard("{Escape}");
    await userEvent.type(screen.getByRole("searchbox"), "alp");

    openMenu();
    await choose("Clear search and filters");

    expect(screen.getByRole("searchbox")).toHaveValue("");
  });
});

describe("the menu of the side", () => {
  const openMenu = () => fireEvent.contextMenu(button(/^Backlog/));

  it("changes between media and games", async () => {
    openMenu();
    expect(screen.getByRole("menuitemradio", { name: "Media" })).toBeChecked();

    await choose("Games", "menuitemradio");

    expect(screen.getAllByText("Delta")).not.toHaveLength(0);
  });

  it("adds a title", async () => {
    openMenu();
    await userEvent.click(screen.getByRole("menuitem", { name: /^Add/ }));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("opens Settings", async () => {
    openMenu();
    await choose("Settings");

    expect(screen.getByText("settings open")).toBeInTheDocument();
  });
});
