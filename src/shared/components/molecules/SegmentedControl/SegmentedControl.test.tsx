import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SegmentedControl } from "./SegmentedControl";

const renderControl = (accentColor?: string) =>
  render(
    <SegmentedControl
      items={[
        { id: "media", label: "Media", accentColor },
        { id: "games", label: "Games", accentColor },
      ]}
      activeId="media"
      onSelect={() => {}}
    />,
  );

describe("SegmentedControl", () => {
  it("lights the active item with its own color, so its text is readable on it", () => {
    renderControl("var(--vee-games)");

    const active = screen.getByRole("button", { name: "Media" });
    expect(active).toHaveAttribute("data-accent", "custom");
    expect(active.style.getPropertyValue("--frog-accent")).toBe(
      "var(--vee-games)",
    );
    expect(screen.getByRole("button", { name: "Games" })).not.toHaveAttribute(
      "data-accent",
    );
  });

  it("keeps the accent around it when the item has no color of its own", () => {
    renderControl();

    expect(screen.getByRole("button", { name: "Media" })).not.toHaveAttribute(
      "data-accent",
    );
  });
});
