import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createBackup } from "@/core/controllers/backup";
import { createItem, getItems } from "@/core/controllers/items";
import { itemsSeed } from "@/core/models/items";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";
import { untranslated } from "@/shared/i18n";

import { ImportDialog } from "./ImportDialog";

vi.mock("@/core/controllers/backup", () => ({ createBackup: vi.fn() }));
vi.mock("@/core/controllers/items", () => ({
  createItem: vi.fn(),
  getItems: vi.fn(),
  updateItem: vi.fn(),
}));
vi.mock("@/core/controllers/progress", () => ({
  addProgress: vi.fn(),
  getMonthMinutes: vi.fn(async () => ({ message: "", payload: 0 })),
}));

const open = (content: string) =>
  render(
    <AppStoreProvider>
      <ImportDialog
        file={new File([content], "export.json")}
        onClose={vi.fn()}
      />
    </AppStoreProvider>,
  );
const library = JSON.stringify({
  items: [itemsSeed[0], { domain: "media", title: "Broken" }],
});
const button = (name: string) => screen.findByRole("button", { name });

beforeEach(() => {
  vi.mocked(createBackup).mockResolvedValue({ message: "", payload: "path" });
  vi.mocked(getItems).mockResolvedValue({ message: "", payload: [] });
  vi.mocked(createItem)
    .mockReset()
    .mockImplementation(async (item) => ({ message: "", payload: item }));
});

describe("ImportDialog", () => {
  it("shows what will happen before changing anything, then the result", async () => {
    open(library);

    expect(await screen.findByText("Broken")).toBeInTheDocument();
    expect(createItem).not.toHaveBeenCalled();

    await userEvent.click(await button("Import"));

    expect(await screen.findByText("Import finished")).toBeInTheDocument();
    expect(createItem).toHaveBeenCalledTimes(1);
  });

  it("explains a file it cannot use and offers no import", async () => {
    open("hello");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This file is not valid JSON",
    );
    expect(screen.queryByRole("button", { name: "Import" })).toBeNull();
  });

  it("stops with an error when the backup fails", async () => {
    vi.mocked(createBackup).mockResolvedValue({
      error: untranslated("Could not find the library folder"),
    });
    open(library);

    await userEvent.click(await button("Import"));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Could not find the library folder",
    );
    expect(createItem).not.toHaveBeenCalled();
  });
});
