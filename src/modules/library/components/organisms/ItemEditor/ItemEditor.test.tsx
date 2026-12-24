import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { IItem, IMediaItem } from "@/core/models/items";
import { addItem, changeItem } from "@/modules/library/services";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";

import { ItemEditor } from "./ItemEditor";

vi.mock("@/modules/library/services", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  addItem: vi.fn(),
  changeItem: vi.fn(),
}));

const renderEditor = (item?: IItem) =>
  render(
    <AppStoreProvider>
      <ItemEditor domain="media" item={item} onClose={() => {}} />
    </AppStoreProvider>,
  );

const add = () => userEvent.click(screen.getByRole("button", { name: "Add" }));

beforeEach(() => {
  vi.mocked(addItem).mockReset();
  vi.mocked(changeItem).mockReset();
});

describe("ItemEditor images", () => {
  it.each([
    ["Cover", "Search cover", "Search covers"],
    ["Wide cover", "Search wide cover", "Search wide covers"],
  ])("searches the %s from its menu", async (field, entry, dialog) => {
    renderEditor();

    fireEvent.contextMenu(screen.getByRole("group", { name: field }));
    await userEvent.click(screen.getByRole("menuitem", { name: entry }));

    expect(
      await screen.findByRole("dialog", { name: dialog }),
    ).toBeInTheDocument();
  });
});

describe("ItemEditor title", () => {
  it("says what is missing instead of disabling Add", async () => {
    renderEditor();

    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
    await add();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Give it a title to save",
    );
    expect(screen.getByRole("textbox", { name: /Title/ })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("textbox", { name: /Title/ })).toHaveFocus();
    expect(addItem).not.toHaveBeenCalled();
  });

  it("clears the message once there is a title", async () => {
    renderEditor();
    await add();

    await userEvent.type(
      screen.getByRole("textbox", { name: /Title/ }),
      "Dark",
    );

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("ItemEditor title of a saved item", () => {
  it("does not save a title that was erased", async () => {
    const media = itemsSeed.find(
      (item) => item.domain === "media",
    ) as IMediaItem;
    renderEditor({ ...media, id: 3 });

    await userEvent.clear(screen.getByRole("textbox", { name: /Title/ }));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Give it a title to save",
    );
    expect(changeItem).not.toHaveBeenCalled();
  });
});

describe("ItemEditor images", () => {
  const banner = "data:image/png;base64,iVBORw0KGgo=";

  it("shows the wide cover of the item beside the cover", () => {
    const media = itemsSeed.find(
      (item) => item.domain === "media",
    ) as IMediaItem;
    renderEditor({ ...media, id: 3, banner });

    const field = screen.getByRole("group", { name: "Wide cover" });
    expect(field.querySelector("img")).toHaveAttribute("src", banner);
  });

  it("asks for the icon and the color of games only", () => {
    const { unmount } = renderEditor();

    expect(screen.queryByRole("group", { name: "Icon" })).toBeNull();
    expect(screen.queryByRole("textbox", { name: "Game color" })).toBeNull();
    unmount();

    render(
      <AppStoreProvider>
        <ItemEditor domain="games" onClose={() => {}} />
      </AppStoreProvider>,
    );
    expect(screen.getByRole("group", { name: "Icon" })).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Game color" }),
    ).toBeInTheDocument();
  });
});
