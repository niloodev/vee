import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Switch } from "./Switch";

describe("Switch", () => {
  it("exposes its label and state", () => {
    render(<Switch checked onChange={vi.fn()} label="Enable MCP server" />);

    expect(
      screen.getByRole("switch", { name: "Enable MCP server" }),
    ).toBeChecked();
  });

  it("asks for the opposite state when clicked", async () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} label="MCP" />);

    await userEvent.click(screen.getByRole("switch", { name: "MCP" }));

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("does nothing while disabled", async () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} label="MCP" disabled />);

    await userEvent.click(screen.getByRole("switch", { name: "MCP" }));

    expect(onChange).not.toHaveBeenCalled();
  });
});
