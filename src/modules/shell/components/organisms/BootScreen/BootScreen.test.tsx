import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BootScreen } from "./BootScreen";
import {
  BOOT_EXIT_MS,
  BOOT_HOLD_MS,
  BOOT_LINES,
  BOOT_REDUCED_EXIT_MS,
  BOOT_REDUCED_HOLD_MS,
  BOOT_START_DELAY_MS,
  BOOT_STEP_MS,
} from "./BootScreen.constants";

const pendingLines = (container: HTMLElement) =>
  container.querySelectorAll("[data-pending]").length;
const progress = () =>
  Number(screen.getByRole("progressbar").getAttribute("aria-valuenow"));
const advance = async (ms: number) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};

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
    const { container } = render(<BootScreen ready={false} />);

    await waitFor(() => expect(pendingLines(container)).toBe(0));
    expect(screen.getByText("vee boot --local")).toBeInTheDocument();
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
      vi.advanceTimersByTime(0);
    });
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
      vi.advanceTimersByTime(0);
    });
    await act(async () => {
      vi.advanceTimersByTime(BOOT_REDUCED_HOLD_MS);
    });

    expect(screen.getByRole("status")).toHaveTextContent("Syncing local data");
    vi.useRealTimers();
  });
});

describe("BootScreen with motion", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("leaves in the middle of the lines when it was only loading", async () => {
    const onExit = vi.fn();
    const onDone = vi.fn();
    const screenOf = (ready: boolean) => (
      <BootScreen ready={ready} full={false} onExit={onExit} onDone={onDone} />
    );
    const { container, rerender } = render(screenOf(false));
    const root = container.querySelector("[data-domain]");
    expect(root).not.toHaveClass("motion-safe:animate-boot-power");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await advance(BOOT_START_DELAY_MS);
    expect(screen.getByRole("status")).toHaveTextContent("Syncing local data");
    expect(onExit).not.toHaveBeenCalled();

    rerender(screenOf(true));
    expect(root).toHaveClass("pointer-events-none");
    expect(pendingLines(container)).toBeGreaterThan(0);
    expect(progress()).toBe(100);
    expect(screen.getByRole("status")).toHaveTextContent("Ready");
    expect(onExit).toHaveBeenCalledTimes(1);

    await advance(BOOT_EXIT_MS);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("reveals the lines one by one, with the bar and the phase following them", async () => {
    const onExit = vi.fn();
    const { container } = render(<BootScreen ready onExit={onExit} />);
    const root = () => container.querySelector("[data-domain]");

    expect(root()).toHaveClass("motion-safe:animate-boot-power");
    expect(root()).not.toHaveClass("pointer-events-none");
    expect(pendingLines(container)).toBe(BOOT_LINES.length);
    expect(progress()).toBe(0);
    expect(screen.getByText("Booting local library")).toBeInTheDocument();

    await advance(BOOT_START_DELAY_MS);
    expect(pendingLines(container)).toBe(BOOT_LINES.length - 1);
    expect(progress()).toBeGreaterThan(0);
    expect(root()).toHaveAttribute(
      "data-domain",
      BOOT_LINES[0].domain ?? "media",
    );

    for (let step = 1; step < BOOT_LINES.length; step++) {
      await advance(BOOT_STEP_MS);
    }
    expect(pendingLines(container)).toBe(0);
    expect(progress()).toBe(100);
    expect(root()).toHaveAttribute(
      "data-domain",
      BOOT_LINES.at(-1)?.domain ?? "media",
    );
    expect(onExit).not.toHaveBeenCalled();

    await advance(BOOT_HOLD_MS);
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
