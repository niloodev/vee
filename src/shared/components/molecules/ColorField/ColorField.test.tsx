import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ColorField } from "./ColorField";

const renderField = (value: string, onValueChange = vi.fn()) =>
  render(
    <ColorField
      label="Media"
      hint="Color of media"
      value={value}
      fallback="#4ee98a"
      presets={["#4ee98a", "#101060"]}
      isForText
      onValueChange={onValueChange}
    />,
  );

describe("ColorField", () => {
  it("goes back to the default and keeps the focus in the field", async () => {
    const onValueChange = vi.fn();
    renderField("#101060", onValueChange);

    await userEvent.click(
      screen.getByRole("button", { name: "Default for Media" }),
    );

    expect(onValueChange).toHaveBeenCalledWith("");
    expect(screen.getByRole("textbox", { name: "Media" })).toHaveFocus();
  });

  it("offers no way back while the default is in use", () => {
    renderField("");

    expect(
      screen.queryByRole("button", { name: "Default for Media" }),
    ).not.toBeInTheDocument();
  });

  it("warns when text in this color would be hard to read", () => {
    renderField("#101060");

    expect(screen.getByRole("status")).toHaveTextContent("too dark");
  });

  it("stays quiet for a readable color", () => {
    renderField("#4ee98a");

    expect(screen.queryByText(/too dark/)).not.toBeInTheDocument();
  });
});
