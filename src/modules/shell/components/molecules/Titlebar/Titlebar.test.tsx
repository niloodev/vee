import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AppStoreProvider } from "@/modules/shell/store/appSlice";

import { Titlebar } from "./Titlebar";

const appWindow = vi.hoisted(() => ({
  isMaximized: vi.fn(async () => false),
  onResized: vi.fn(async () => () => {}),
  minimize: vi.fn(),
  toggleMaximize: vi.fn(),
  close: vi.fn(),
}));

vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: () => appWindow,
}));

const renderBar = () =>
  render(
    <AppStoreProvider>
      <Titlebar />
    </AppStoreProvider>,
  );

describe("Titlebar", () => {
  it("lets the whole bar, its text included, drag the window and keeps its decoration from the screen reader", () => {
    renderBar();

    const bar = screen.getByRole("banner");
    expect(bar).toHaveAttribute("data-tauri-drag-region", "deep");
    expect(bar).toHaveAttribute("data-flush");
    expect(screen.getByText(/^vee · /).closest("[aria-hidden]")).toBeTruthy();
    expect(screen.getByText(/^~\/vee\//).closest("[aria-hidden]")).toBeTruthy();
  });

  it("drives the window from its controls", async () => {
    renderBar();

    await userEvent.click(screen.getByRole("button", { name: "Minimize" }));
    await userEvent.click(screen.getByRole("button", { name: "Maximize" }));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(appWindow.minimize).toHaveBeenCalled();
    expect(appWindow.toggleMaximize).toHaveBeenCalled();
    expect(appWindow.close).toHaveBeenCalled();
  });

  it("says what each window button does on hover", async () => {
    appWindow.isMaximized.mockResolvedValueOnce(true);
    renderBar();

    await userEvent.hover(
      await screen.findByRole("button", { name: "Restore" }),
    );

    const hint = screen.getByText("Restore");
    await waitFor(() => expect(hint.style.display).toBe("block"));
  });

  it("has the window actions on a right click, away from the dragging area", async () => {
    renderBar();
    const bar = screen.getByRole("banner");

    fireEvent.contextMenu(bar);
    const menu = screen.getByRole("menu", { name: "Window" });
    expect(bar).not.toContainElement(menu);
    await userEvent.click(screen.getByRole("menuitem", { name: "Maximize" }));
    expect(appWindow.toggleMaximize).toHaveBeenCalled();

    fireEvent.contextMenu(bar);
    await userEvent.click(screen.getByRole("menuitem", { name: /^Close/ }));
    expect(appWindow.close).toHaveBeenCalled();
  });
});
