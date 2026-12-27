import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import { shellModules } from "@/modules/shell/shell.config";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { ShellPage } from "./ShellPage";

const mediaBase = itemsSeed.find((i) => i.domain === "media") as IMediaItem;
const gameBase = itemsSeed.find((i) => i.domain === "games") as IGameItem;

const library: IItem[] = [
  {
    ...mediaBase,
    id: 1,
    title: "Alpha",
    status: "backlog",
    genres: ["Drama"],
    year: 2031,
  },
  { ...mediaBase, id: 2, title: "Beta", status: "dropped", genres: ["Crime"] },
  { ...mediaBase, id: 3, title: "Gamma", status: "archived", type: "Film" },
  ...Array.from({ length: 12 }, (_, index) => ({
    ...mediaBase,
    id: 10 + index,
    title: `Done ${index}`,
    status: "completed" as const,
  })),
  { ...gameBase, id: 30, title: "Delta" },
];

function Load() {
  const { setItems } = useApp();
  return <button onClick={() => setItems(library)}>load</button>;
}

const click = (name: string | RegExp) =>
  userEvent.click(screen.getByRole("button", { name }));

beforeEach(async () => {
  render(
    <AppStoreProvider>
      <Load />
      <ShellPage />
    </AppStoreProvider>,
  );
  await click("load");
});

describe("browsing the library", () => {
  it("has a tab definition for every navigation item", () => {
    for (const { nav, library: config } of shellModules) {
      const ids = nav.flatMap((section) => section.items.map(({ id }) => id));
      expect(Object.keys(config.tabs).sort()).toEqual(ids.sort());
    }
  });

  it("counts items per tab and shows only the ones in the tab", async () => {
    await click("Dropped1");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Dropped",
    );
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
    expect(screen.getByText(/· 1 title$/)).toBeInTheDocument();
  });

  it("searches, explains an empty result and clears it", async () => {
    const search = screen.getByRole("searchbox");

    await userEvent.type(search, "crime");
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();

    await userEvent.type(search, "zzz");
    expect(screen.getByText("No matches")).toBeInTheDocument();

    await click("Clear search and filters");
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });

  it("filters by genre and clears the filters", async () => {
    await click("Filters");
    await userEvent.click(screen.getByRole("combobox", { name: "Genre" }));
    await userEvent.click(await screen.findByRole("option", { name: "Drama" }));

    expect(screen.getByRole("button", { name: "Filters · 1" })).toBeVisible();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();

    await click("Clear 1 filter");
    expect(screen.getByText("Beta")).toBeInTheDocument();
  });

  it("goes back to the first page when the tab changes", async () => {
    await click("Next page");
    expect(screen.getByText("13-14")).toBeInTheDocument();

    await click("Backlog1");

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("keeps the items when switching to the list view", async () => {
    await userEvent.click(screen.getByRole("radio", { name: "List view" }));

    const table = screen.getByRole("table", { name: "Titles" });
    expect(
      within(table).getByRole("button", { name: /^(?!Actions).*Alpha/ }),
    ).toBeVisible();
  });

  it("opens a title from its row and gives the focus back to the row", async () => {
    await userEvent.click(screen.getByRole("radio", { name: "List view" }));
    const row = () =>
      within(screen.getByRole("table", { name: "Titles" })).getByRole(
        "button",
        { name: /^(?!Actions).*Alpha/ },
      );

    await userEvent.click(row());
    expect(
      screen.getByRole("heading", { level: 1, name: "Alpha" }),
    ).toHaveFocus();

    await userEvent.keyboard("{Escape}");

    expect(row()).toHaveFocus();
  });

  it("filters by type and goes back to every type", async () => {
    await click("Filters");
    await userEvent.selectOptions(screen.getByLabelText("Type"), "Film");
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Type"), "All");
    expect(screen.getByText("Alpha")).toBeInTheDocument();
  });

  it("filters from a year typed in the field", async () => {
    await click("Filters");
    await userEvent.type(screen.getByLabelText("Year from"), "2030");

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
  });

  it("shows more titles per page when the page size grows", async () => {
    expect(screen.getByText("1-12")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: "24" }));

    expect(screen.queryByText("1-12")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("drops the search when the domain changes", async () => {
    await userEvent.type(screen.getByRole("searchbox"), "crime");

    await userEvent.click(screen.getByRole("radio", { name: "Games" }));

    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getAllByText("Delta").length).toBeGreaterThan(0);
  });

  it("offers types only where there are types", async () => {
    await click(/^Filter/);
    expect(screen.getByLabelText("Type")).toBeInTheDocument();
    expect(screen.getByText("Types")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: "Games" }));
    await click(/^Filter/);

    expect(screen.getByText("Genre")).toBeInTheDocument();
    expect(screen.queryByLabelText("Type")).toBeNull();
    expect(screen.queryByText("Types")).toBeNull();
  });
});
