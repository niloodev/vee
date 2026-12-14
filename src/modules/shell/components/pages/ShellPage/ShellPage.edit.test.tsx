import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/items";
import { addProgress, getMonthMinutes } from "@/core/controllers/progress";
import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import { untranslated } from "@/shared/i18n";

import { ShellPage } from "./ShellPage";

vi.mock("@/core/controllers/items", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createItem: vi.fn(),
  deleteItem: vi.fn(),
  getItem: vi.fn(),
  updateItem: vi.fn(),
}));

vi.mock("@/core/controllers/progress", () => ({
  addProgress: vi.fn(),
  getMonthMinutes: vi.fn(),
}));

const media = {
  ...itemsSeed[0],
  id: 1,
  uid: "one",
  title: "Alpha",
  status: "backlog",
} as IMediaItem;
const game = {
  ...itemsSeed.at(-1),
  id: 2,
  uid: "two",
  title: "Delta",
} as IGameItem;

const library = new Map<number, IItem>();

function Load() {
  const { setItems } = useApp();
  return <button onClick={() => setItems([media, game])}>load</button>;
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const click = (name: string | RegExp) => userEvent.click(button(name));
const field = (name: string) => screen.getByLabelText(name);

beforeEach(async () => {
  vi.mocked(controllers.createItem).mockReset();
  vi.mocked(controllers.deleteItem).mockReset();
  library.set(1, media).set(2, game);
  vi.mocked(controllers.getItem)
    .mockReset()
    .mockImplementation(async (id) => ({
      message: "",
      payload: library.get(id)!,
    }));
  vi.mocked(controllers.updateItem)
    .mockReset()
    .mockImplementation(async (item) => {
      library.set(item.id!, item);
      return { message: "", payload: item };
    });
  render(
    <AppStoreProvider>
      <Load />
      <ShellPage />
    </AppStoreProvider>,
  );
  await click("load");
});

describe("adding a title", () => {
  beforeEach(async () => {
    await click("Add title");
  });

  it("needs a title, then stores the item and opens it", async () => {
    vi.mocked(controllers.createItem).mockImplementation(async (item) => ({
      message: "",
      payload: { ...item, id: 9, uid: "nine" },
    }));
    await click("Add");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Give it a title to save",
    );
    expect(controllers.createItem).not.toHaveBeenCalled();

    await userEvent.type(field("Title"), "Arrival");
    await userEvent.selectOptions(field("Type"), "Film");
    await userEvent.type(field("Runtime (min)"), "116");
    await click("Add");

    expect(controllers.createItem).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Arrival",
        type: "Film",
        total: 116,
        unit: "min",
      }),
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: "Arrival" }),
    ).toBeInTheDocument();
  });

  it("keeps the form open and explains when it cannot save", async () => {
    vi.mocked(controllers.createItem).mockResolvedValue({
      error: untranslated("Could not save the item"),
    });

    await userEvent.type(field("Title"), "Arrival");
    await click("Add");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save the item",
    );
    expect(field("Title")).toHaveValue("Arrival");
  });

  it("asks before throwing away what was typed", async () => {
    await userEvent.type(field("Title"), "Arrival{Escape}");
    await click("Keep editing");
    expect(field("Title")).toHaveValue("Arrival");

    await userEvent.keyboard("{Escape}");
    await click("Discard");
    expect(document.querySelector("dialog[open]")).toBeNull();
  });

  it("closes at once when nothing was typed", async () => {
    await userEvent.keyboard("{Escape}");

    expect(document.querySelector("dialog[open]")).toBeNull();
  });
});

describe("opening a title", () => {
  beforeEach(async () => {
    await click("Alpha");
  });

  it("moves the focus to the item and back to its card", async () => {
    expect(
      screen.getByRole("heading", { level: 1, name: "Alpha" }),
    ).toHaveFocus();

    await userEvent.keyboard("{Escape}");

    expect(button("Alpha")).toHaveFocus();
  });

  it("does not leave the page with Esc while a genre is being typed", async () => {
    await userEvent.type(field("Genres"), "Cri{Escape}");

    expect(button("Edit")).toBeInTheDocument();
  });

  it("changes rating and status, then goes back", async () => {
    await userEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    await userEvent.selectOptions(field("Status"), "dropped");

    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 1, rating: 4, status: "dropped" }),
    );

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  });

  it("closes only the cover dialog with Esc, and stays on the title", async () => {
    await click(/^(Change|Upload) cover$/);
    expect(document.querySelector("dialog[open]")).not.toBeNull();

    await userEvent.keyboard("{Escape}");

    expect(document.querySelector("dialog[open]")).toBeNull();
    expect(button("Edit")).toBeInTheDocument();
  });

  it("takes the rating back to none, and keeps the focus on the stars", async () => {
    await userEvent.click(screen.getByRole("radio", { name: "4 of 5" }));
    await click("Clear rating");

    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 1, rating: 0 }),
    );
    expect(screen.getByRole("button", { name: "Clear rating" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "1 of 5" })).toHaveFocus();
  });

  it("takes the rating back to none when the chosen star is picked again", async () => {
    const fourStars = () => screen.getByRole("radio", { name: "4 of 5" });
    await userEvent.click(fourStars());
    expect(fourStars()).toBeChecked();

    await userEvent.click(fourStars());

    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 1, rating: 0 }),
    );
    expect(fourStars()).not.toBeChecked();
  });

  it("tracks progress and shows it in the hours of the month", async () => {
    vi.mocked(addProgress).mockImplementation(async (entry) => ({
      message: "",
      payload: entry,
    }));
    vi.mocked(getMonthMinutes).mockResolvedValue({ message: "", payload: 90 });

    await click("Finish episode 8");

    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: 8, epMinute: 0, status: "watching" }),
    );
    expect(addProgress).toHaveBeenCalledWith({ itemUid: "one", minutes: 40 });
    await userEvent.keyboard("{Escape}");
    expect(await screen.findByText("1.5")).toBeInTheDocument();
  });

  it("saves the notes when leaving the field and discards them with Esc", async () => {
    await userEvent.clear(field("Notes"));
    await userEvent.type(field("Notes"), "Nope{Escape}");
    await userEvent.tab();
    expect(controllers.updateItem).not.toHaveBeenCalled();

    await userEvent.clear(field("Notes"));
    await userEvent.type(field("Notes"), "Loved it");
    await userEvent.tab();
    expect(controllers.updateItem).toHaveBeenCalledWith(
      expect.objectContaining({ notes: "Loved it" }),
    );
  });

  it("archives and restores to the previous status", async () => {
    await click("Archive");
    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: "archived", prevStatus: "backlog" }),
    );

    await click("Restore");
    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ status: "backlog" }),
    );
  });

  it("shows the stored value again when a change fails", async () => {
    vi.mocked(controllers.updateItem).mockResolvedValue({
      error: untranslated("Could not save the item"),
    });

    await userEvent.selectOptions(field("Status"), "dropped");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not save the item",
    );
    expect(field("Status")).toHaveValue("backlog");
  });

  it("edits the item in the form", async () => {
    await click("Edit");
    await userEvent.clear(field("Title"));
    await userEvent.type(field("Title"), "Beta");
    await click("Save");

    expect(
      await screen.findByRole("heading", { level: 1, name: "Beta" }),
    ).toBeInTheDocument();
  });

  it("deletes only after confirming", async () => {
    vi.mocked(controllers.deleteItem).mockResolvedValue({
      message: "",
      payload: 1,
    });

    await click("Delete");
    await click("Cancel");
    expect(controllers.deleteItem).not.toHaveBeenCalled();

    await click("Delete");
    const confirm = screen.getAllByRole("button", { name: "Delete" }).at(-1)!;
    await userEvent.click(confirm);

    expect(controllers.deleteItem).toHaveBeenCalledWith(1);
    await waitFor(() =>
      expect(screen.queryByText("Alpha")).not.toBeInTheDocument(),
    );
  });
});

describe("color of a game", () => {
  it("is saved, shows on the card and can be removed", async () => {
    await userEvent.click(screen.getByRole("radio", { name: "Games" }));
    await click(/^Archived/);
    const card = () => button("Delta").closest("article");
    expect(card()?.style.getPropertyValue("--frog-tone")).toBe("");

    await click("Delta");
    await click("Edit");
    await click("Choose Game color");
    await click(/Purple/);
    await click("Save");
    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 2, color: "#a06bff" }),
    );
    await userEvent.keyboard("{Escape}");
    expect(card()?.style.getPropertyValue("--frog-tone")).toBe("#a06bff");

    await click("Delta");
    await click("Edit");
    await click("Clear Game color");
    await click("Save");
    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 2, color: "" }),
    );
  });

  it("is not offered for titles", async () => {
    await click("Alpha");
    await click("Edit");

    expect(
      screen.queryByRole("button", { name: /^Game color/ }),
    ).not.toBeInTheDocument();
  });
});

describe("icon of a game", () => {
  it("can be picked by hand and removed in the form", async () => {
    const icon = "data:image/png;base64,AAAA";
    library.set(2, { ...game, icon });
    await userEvent.click(screen.getByRole("radio", { name: "Games" }));
    await click(/^Archived/);
    await click("Delta");
    await userEvent.type(field("Notes"), "!");
    await userEvent.tab();
    await waitFor(() =>
      expect(controllers.updateItem).toHaveBeenCalledWith(
        expect.objectContaining({ icon }),
      ),
    );

    await click("Edit");
    const iconField = screen.getByRole("group", { name: "Icon" });
    await userEvent.click(
      within(iconField).getByRole("button", { name: /Remove/ }),
    );
    await click("Save");

    expect(controllers.updateItem).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 2, icon: "" }),
    );
  });
});
