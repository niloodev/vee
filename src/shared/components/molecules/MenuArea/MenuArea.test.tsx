import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MenuArea } from "./MenuArea";
import type { TargetMenu } from "./MenuArea.types";

const openItem = vi.fn();

const menuOf = (target: Element): TargetMenu | null => {
  const card = target.closest<HTMLElement>("[data-card]");
  return (
    card && {
      label: "Card",
      items: [{ label: "Open", onSelect: openItem }],
      opener: card.querySelector("button"),
    }
  );
};

const renderArea = () =>
  render(
    <MenuArea label="Library" items={[{ label: "Add title" }]} menuOf={menuOf}>
      <p>background</p>
      <div data-card>
        <button>Alpha</button>
        <span>details</span>
      </div>
      <dialog open>
        <p>question</p>
      </dialog>
    </MenuArea>,
  );

describe("MenuArea", () => {
  it("opens the menu of what is under the pointer", () => {
    renderArea();

    fireEvent.contextMenu(screen.getByText("details"));

    expect(screen.getByRole("menu", { name: "Card" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Open" })).toHaveFocus();
  });

  it("opens the menu of the area anywhere else, even after the one of a card", () => {
    renderArea();
    fireEvent.contextMenu(screen.getByText("details"));

    fireEvent.contextMenu(screen.getByText("background"));

    expect(screen.getByRole("menu", { name: "Library" })).toBeInTheDocument();
    expect(screen.queryByRole("menuitem", { name: "Open" })).toBeNull();
  });

  it("gives the focus to the card when it closes", async () => {
    renderArea();
    fireEvent.contextMenu(screen.getByText("details"));

    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.getByRole("button", { name: "Alpha" })).toHaveFocus();
  });

  it("does not open behind a dialog, nor lets the browser menu open there", () => {
    renderArea();

    const notPrevented = fireEvent.contextMenu(screen.getByText("question"));

    expect(notPrevented).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("opens the right menu after a long press", () => {
    vi.useFakeTimers();
    renderArea();

    fireEvent.pointerDown(screen.getByText("details"), {
      pointerType: "touch",
    });
    vi.advanceTimersByTime(600);
    vi.useRealTimers();

    return screen.findByRole("menu", { name: "Card" });
  });

  it("leaves a long press on a text field to the system", () => {
    vi.useFakeTimers();
    render(
      <MenuArea label="Library" items={[{ label: "Add title" }]}>
        <input aria-label="Search" />
      </MenuArea>,
    );

    fireEvent.pointerDown(screen.getByLabelText("Search"), {
      pointerType: "touch",
    });
    act(() => vi.advanceTimersByTime(600));
    vi.useRealTimers();

    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("leaves the innermost area to answer", () => {
    render(
      <MenuArea label="Page" items={[{ label: "Back" }]}>
        <MenuArea label="Cover" items={[{ label: "Change" }]}>
          <p>cover</p>
        </MenuArea>
      </MenuArea>,
    );

    fireEvent.contextMenu(screen.getByText("cover"));

    expect(screen.getAllByRole("menu")).toHaveLength(1);
    expect(screen.getByRole("menu", { name: "Cover" })).toBeInTheDocument();
  });
});
