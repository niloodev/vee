import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { TagInput } from "./TagInput";

const onChange = vi.fn();

function Example() {
  const [tags, setTags] = useState(["Drama"]);
  return (
    <TagInput
      label="Genres"
      tags={tags}
      suggestions={["drama", "Comedy"]}
      onChange={(next) => {
        setTags(next);
        onChange(next);
      }}
    />
  );
}

const input = () => screen.getByRole("textbox", { name: "Add to Genres" });

beforeEach(() => {
  onChange.mockReset();
  render(<Example />);
});

describe("TagInput", () => {
  it("adds a tag with Enter, comma or by leaving the field", async () => {
    await userEvent.type(input(), " #Crime {Enter}War,Noir");
    await userEvent.tab();

    expect(onChange).toHaveBeenLastCalledWith([
      "Drama",
      "Crime",
      "War",
      "Noir",
    ]);
  });

  it("ignores blanks and repeated tags", async () => {
    await userEvent.type(input(), "  {Enter}DRAMA{Enter}");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("removes a tag by its button or with Backspace", async () => {
    await userEvent.type(input(), "Crime{Enter}{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith(["Drama"]);

    await userEvent.click(screen.getByRole("button", { name: "Remove Drama" }));
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it("suggests only what is not there yet", async () => {
    expect(
      screen.queryByRole("button", { name: "+ drama" }),
    ).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "+ Comedy" }));
    expect(onChange).toHaveBeenLastCalledWith(["Drama", "Comedy"]);
  });
});
