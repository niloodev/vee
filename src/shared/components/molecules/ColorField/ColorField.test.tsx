import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ColorField } from "./ColorField";
import { CARD_COLOR } from "./ColorField.constants";
import { colorNames } from "./ColorField.messages";

const renderField = (value: string, onValueChange = vi.fn()) =>
  render(
    <ColorField
      label="Media"
      hint="Color of media"
      value={value}
      fallback="#4ee98a"
      presets={[
        { value: "#4ee98a", label: colorNames.green },
        { value: "#101060", label: colorNames.blue },
      ]}
      isForText
      onValueChange={onValueChange}
    />,
  );

describe("ColorField", () => {
  it("goes back to the default and keeps the focus in the field", async () => {
    const onValueChange = vi.fn();
    renderField("#101060", onValueChange);

    await userEvent.click(
      screen.getByRole("button", { name: "Media: use the default color" }),
    );

    expect(onValueChange).toHaveBeenCalledWith("");
    expect(screen.getByRole("textbox", { name: "Media" })).toHaveFocus();
  });

  it("keeps the way back inside the field, with the hint describing it", () => {
    renderField("#101060");

    const field = screen.getByRole("textbox", { name: "Media" });
    const back = screen.getByRole("button", {
      name: "Media: use the default color",
    });
    expect(field).toHaveAccessibleDescription("Color of media");
    expect(field.parentElement).toContainElement(back);
    expect(back).toHaveTextContent("");
  });

  it("offers no way back while the default is in use", () => {
    renderField("");

    expect(
      screen.getByRole("button", { name: "Media: use the default color" }),
    ).toBeDisabled();
  });

  it("warns when text in this color would be hard to read", () => {
    renderField("#101060");

    expect(screen.getByText(/too dark/).closest("[aria-live]")).toBeTruthy();
  });

  it("names each ready color instead of reading its code", async () => {
    renderField("");

    await userEvent.click(screen.getByRole("button", { name: "Choose Media" }));

    expect(
      await screen.findByRole("button", { name: /Green/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /#4ee98a/ })).toBeNull();
  });

  it("stays quiet for a readable color", () => {
    renderField("#4ee98a");

    expect(screen.queryByText(/too dark/)).not.toBeInTheDocument();
  });
});

describe("ColorField card color", () => {
  it("matches the card surface of the design system", () => {
    const styles = readFileSync(
      createRequire(import.meta.url).resolve("@niloodev/frog-ui/styles.css"),
      "utf8",
    ).toLowerCase();
    const gray = styles.match(
      /--frog-surface-card:\s*var\((--frog-[a-z0-9-]+)\)/,
    );
    const value = gray
      ? styles.match(new RegExp(`${gray[1]}:\\s*(#[0-9a-f]{6})`))?.[1]
      : styles.match(/--frog-surface-card:\s*(#[0-9a-f]{6})/)?.[1];

    expect(value).toBe(CARD_COLOR);
  });
});
