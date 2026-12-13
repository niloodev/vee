import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { useReturnFocus } from "./useReturnFocus";

function Panel({ onDone }: { onDone: () => void }) {
  useReturnFocus();
  return (
    <button type="button" onClick={onDone} autoFocus>
      Done
    </button>
  );
}

function Example() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Open
      </button>
      {isOpen && <Panel onDone={() => setIsOpen(false)} />}
    </>
  );
}

describe("useReturnFocus", () => {
  it("gives the focus back to the opener when the panel goes away", async () => {
    render(<Example />);

    await userEvent.click(screen.getByRole("button", { name: "Open" }));
    await userEvent.click(screen.getByRole("button", { name: "Done" }));

    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });
});
