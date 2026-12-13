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
      clearLabel="Any rating"
    />,
  );

describe("RatingField", () => {
  it("goes back to no rating and keeps the focus on the stars", async () => {
    const onValueChange = vi.fn();
    renderField(3, onValueChange);

    await userEvent.click(screen.getByRole("button", { name: "Any rating" }));

    expect(onValueChange).toHaveBeenCalledWith(0);
    expect(screen.getByRole("radio", { name: "1 of 5" })).toHaveFocus();
  });

  it("has nothing to clear without a rating", () => {
    renderField(0);

    expect(screen.getByRole("button", { name: "Any rating" })).toBeDisabled();
  });
});
