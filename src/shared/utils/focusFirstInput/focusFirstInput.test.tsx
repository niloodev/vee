import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { focusFirstInput } from "./focusFirstInput";

describe("focusFirstInput", () => {
  it("gives the focus to the first field beside the button", async () => {
    render(
      <div>
        <input aria-label="One star" type="radio" />
        <input aria-label="Two stars" type="radio" />
        <button type="button" onClick={focusFirstInput}>
          Clear
        </button>
      </div>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(screen.getByRole("radio", { name: "One star" })).toHaveFocus();
  });
});
