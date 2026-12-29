import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { RatingField } from "./RatingField";

const renderField = (value: number, onValueChange = vi.fn()) =>
  render(
    <RatingField
      label="Minimum rating"
      value={value}
      onValueChange={onValueChange}
      emptyLabel="Any rating"
    />,
  );

describe("RatingField", () => {
  it("goes back to no rating from the keyboard", async () => {
    const onValueChange = vi.fn();
    renderField(3, onValueChange);

    screen.getByRole("radio", { name: "3 of 5" }).focus();
    await userEvent.keyboard("{Delete}");

    expect(onValueChange).toHaveBeenCalledWith(0);
  });

  it("tells the screen reader which keys clear it", () => {
    renderField(3);

    expect(
      screen.getByRole("group", { name: "Minimum rating" }),
    ).toHaveAccessibleDescription(/press Delete to clear/);
  });

  it("gives half stars", async () => {
    const onValueChange = vi.fn();
    renderField(3, onValueChange);

    await userEvent.click(screen.getByRole("radio", { name: "3.5 of 5" }));

    expect(onValueChange).toHaveBeenCalledWith(3.5);
  });

  it("has no button of its own to clear, the stars do it", () => {
    renderField(3);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("writes the empty label beside the stars at zero", () => {
    renderField(0);

    const shown = screen
      .getAllByText("Any rating")
      .filter((element) => !element.closest("[role=status]"));
    expect(shown).toHaveLength(1);
  });
});
