import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BootScreen } from "./BootScreen";
import {
  BOOT_LINES,
  BOOT_REDUCED_EXIT_MS,
  BOOT_REDUCED_HOLD_MS,
} from "./BootScreen.constants";

describe("BootScreen", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        matches: query.includes("reduce"),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows every start up line at once when motion is reduced, with the checks marked ok", async () => {
    render(<BootScreen ready={false} />);

    expect(await screen.findByText("vee boot --local")).toBeInTheDocument();
    const checks = BOOT_LINES.filter((line) => line.ok).length;
    expect(screen.getAllByText("ok")).toHaveLength(checks);
  });

  it("names its progress bar and stops short of full while the data is not ready", () => {
    render(<BootScreen ready={false} />);

    const bar = screen.getByRole("progressbar", { name: "Opening Vee" });
    expect(Number(bar.getAttribute("aria-valuenow"))).toBeLessThan(100);
  });

  it("fills the bar, says it is ready and hands over once the data is ready", async () => {
    vi.useFakeTimers();
    const onExit = vi.fn();
    const onDone = vi.fn();
    render(<BootScreen ready onExit={onExit} onDone={onDone} />);

    await act(async () => {
      vi.advanceTimersByTime(BOOT_REDUCED_HOLD_MS);
    });

    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Ready");
    expect(onExit).toHaveBeenCalledTimes(1);

    await act(async () => {
      vi.advanceTimersByTime(BOOT_REDUCED_EXIT_MS);
    });

    expect(onDone).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("says it is syncing while the data is still loading, and announces nothing before", async () => {
    vi.useFakeTimers();
    render(<BootScreen ready={false} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    await act(async () => {
      vi.advanceTimersByTime(BOOT_REDUCED_HOLD_MS);
    });

    expect(screen.getByRole("status")).toHaveTextContent("Syncing local data");
    vi.useRealTimers();
  });
});
