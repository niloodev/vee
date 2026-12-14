import { render, screen } from "@testing-library/react";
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
    const { container } = renderBar();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    const bar = container.querySelector("header > div");
    expect(bar).toHaveAttribute("data-tauri-drag-region", "deep");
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
});
