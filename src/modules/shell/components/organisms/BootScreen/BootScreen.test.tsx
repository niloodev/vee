import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BootScreen } from "./BootScreen";
import { BOOT_LINES } from "./BootScreen.constants";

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
});
