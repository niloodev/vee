import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GenreInput } from "./GenreInput";

const onValueChange = vi.fn();

function Example() {
  const [genres, setGenres] = useState(["Drama"]);
  return (
    <GenreInput
      label="Genres"
      value={genres}
      suggestions={["drama", "Comedy"]}
      onValueChange={(next) => {
        setGenres(next);
        onValueChange(next);
      }}
    />
  );
}

const input = () => screen.getByRole("textbox", { name: "Genres" });

beforeEach(() => {
  onValueChange.mockReset();
  render(<Example />);
});

describe("GenreInput", () => {
  it("adds a genre with Enter or a comma", async () => {
    await userEvent.type(input(), "Crime{Enter}War,");

    expect(onValueChange).toHaveBeenLastCalledWith(["Drama", "Crime", "War"]);
  });

  it("ignores blanks and repeated genres", async () => {
    await userEvent.type(input(), "  {Enter}DRAMA{Enter}");

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("refuses a genre longer than the library keeps", async () => {
    await userEvent.type(input(), `${"x".repeat(61)}{Enter}`);

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("removes a genre by its button", async () => {
    await userEvent.click(screen.getByRole("button", { name: "Remove Drama" }));

    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("suggests only what is not there yet", async () => {
    expect(
      screen.queryByRole("button", { name: "Add drama" }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Add Comedy" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["Drama", "Comedy"]);
  });

  it("offers no suggestion once the list is full", () => {
    cleanup();
    render(
      <GenreInput
        label="Full"
        value={Array.from({ length: 30 }, (_, index) => `Genre ${index}`)}
        suggestions={["Comedy"]}
        onValueChange={onValueChange}
      />,
    );

    expect(
      screen.queryByRole("group", { name: "Suggested" }),
    ).not.toBeInTheDocument();
  });
});
