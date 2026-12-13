import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { Dialog } from "./Dialog";

function Example({ autofocus }: { autofocus?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>open</button>
      <Dialog
        label="Example"
        open={open}
        onClose={() => setOpen(false)}
        title="demo.sh"
      >
        <button data-autofocus={autofocus}>first</button>
        <button>last</button>
      </Dialog>
    </>
  );
}

const button = (name: string) => screen.getByRole("button", { name });

const openDialog = async () => {
  render(<Example />);
  await userEvent.click(button("open"));
};

describe("Dialog", () => {
  it("moves the focus into the dialog", async () => {
    await openDialog();

    expect(screen.getByRole("dialog")).toHaveFocus();
  });

  it("starts in the marked field and still gives the focus back", async () => {
    render(<Example autofocus />);
    await userEvent.click(button("open"));
    expect(button("first")).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    expect(button("open")).toHaveFocus();
  });

  it("keeps Tab inside the dialog in both directions", async () => {
    await openDialog();

    await userEvent.tab({ shift: true });
    expect(button("last")).toHaveFocus();
    await userEvent.tab();
    expect(button("Close")).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(button("last")).toHaveFocus();
  });

  it("closes with Esc and gives the focus back", async () => {
    await openDialog();

    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(button("open")).toHaveFocus();
  });
});
