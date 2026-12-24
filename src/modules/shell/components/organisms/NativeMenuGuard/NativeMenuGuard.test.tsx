import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { MenuArea } from "@/shared/components/molecules";

import { NativeMenuGuard } from "./NativeMenuGuard";

const renderGuard = () =>
  render(
    <NativeMenuGuard>
      <p>outside</p>
      <MenuArea label="Library" items={[{ label: "Add title" }]}>
        <input aria-label="Search" />
        <input type="checkbox" aria-label="Choice" />
        <p>inside</p>
      </MenuArea>
    </NativeMenuGuard>,
  );

afterEach(() => window.getSelection()?.removeAllRanges());

describe("NativeMenuGuard", () => {
  it("keeps the browser menu out where there is nothing to do", () => {
    renderGuard();

    expect(fireEvent.contextMenu(screen.getByText("outside"))).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("lets the menus of the app open", () => {
    renderGuard();

    fireEvent.contextMenu(screen.getByText("inside"));

    expect(screen.getByRole("menu", { name: "Library" })).toBeInTheDocument();
  });

  it("leaves a text field to the menu of the system", () => {
    renderGuard();

    expect(fireEvent.contextMenu(screen.getByLabelText("Search"))).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does not take an empty area for text when everything is selected", () => {
    renderGuard();
    window.getSelection()?.selectAllChildren(document.body);
    Range.prototype.getClientRects = () =>
      [new DOMRect(0, 0, 500, 500)] as unknown as DOMRectList;

    const area = screen.getByText("inside").parentElement!;
    expect(fireEvent.contextMenu(area, { clientX: 20, clientY: 20 })).toBe(
      false,
    );
  });

  it("does not take a checkbox for a text field", () => {
    renderGuard();

    expect(fireEvent.contextMenu(screen.getByLabelText("Choice"))).toBe(false);
  });

  it("leaves selected text to the menu of the system, and only there", () => {
    renderGuard();
    const text = screen.getByText("inside");
    window.getSelection()?.selectAllChildren(text);
    Range.prototype.getClientRects = () =>
      [new DOMRect(10, 10, 50, 20)] as unknown as DOMRectList;

    expect(fireEvent.contextMenu(text, { clientX: 20, clientY: 20 })).toBe(
      true,
    );
    expect(fireEvent.contextMenu(text, { clientX: 90, clientY: 20 })).toBe(
      false,
    );
  });
});
