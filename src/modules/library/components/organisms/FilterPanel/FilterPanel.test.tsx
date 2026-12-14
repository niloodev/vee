import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { describe, expect, it } from "vitest";

import { EMPTY_FILTERS } from "@/modules/library/store/librarySlice";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { FilterPanel } from "./FilterPanel";

function PickedGenre({ genre }: { genre: string }) {
  const { browseLibrary, library } = useApp();

  useEffect(() => {
    browseLibrary({ filters: { ...EMPTY_FILTERS, genres: [genre] } });
  }, [browseLibrary, genre]);

  return <output>{library.filters.genres.join(",")}</output>;
}

const renderPanel = (picked: string, shown: string) =>
  render(
    <AppStoreProvider>
      <PickedGenre genre={picked} />
      <FilterPanel types={[]} genres={[shown]} />
    </AppStoreProvider>,
  );

describe("FilterPanel genres", () => {
  it("keeps a genre selected when it is shown in another case", () => {
    renderPanel("Sci-Fi", "Sci-fi");

    expect(
      screen.getByRole("button", { name: "Remove Sci-fi" }),
    ).toBeInTheDocument();
  });

  it("turns the genre off in whatever case it was picked", async () => {
    renderPanel("Sci-Fi", "Sci-fi");

    await userEvent.click(
      screen.getByRole("button", { name: "Remove Sci-fi" }),
    );

    expect(screen.queryByRole("button", { name: "Remove Sci-fi" })).toBeNull();
  });
});

describe("FilterPanel hidden genres", () => {
  it("still shows a picked genre that no title has anymore", async () => {
    renderPanel("Horror", "Drama");

    await userEvent.click(
      screen.getByRole("button", { name: "Remove Horror" }),
    );

    expect(screen.queryByRole("button", { name: "Remove Horror" })).toBeNull();
  });
});

describe("FilterPanel rating", () => {
  it("names the minimum rating once, by its stars", () => {
    renderPanel("Drama", "Drama");

    expect(
      screen.getAllByRole("group", { name: "Minimum rating" }),
    ).toHaveLength(1);
  });
});
