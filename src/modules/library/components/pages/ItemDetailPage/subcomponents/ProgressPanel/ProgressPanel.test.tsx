import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { IMediaItem } from "@/core/models/items";
import { createBlankItem } from "@/modules/library/rules";

import { ProgressPanel } from "./ProgressPanel";

const renderPanel = (item: Partial<IMediaItem>) =>
  render(
    <ProgressPanel
      item={{ ...createBlankItem("media"), ...item } as IMediaItem}
      onStepEpisodes={vi.fn()}
      onStepMinutes={vi.fn()}
      onFinish={vi.fn()}
    />,
  );

describe("ProgressPanel", () => {
  it("shows a still ongoing bar for a series with no total yet", () => {
    renderPanel({ type: "Series", unit: "eps", value: 2, total: 0 });

    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuetext")).toMatch(/ongoing/);
    expect(bar).not.toHaveAttribute("aria-valuenow");
  });

  it("keeps a film with no runtime as text, without a bar", () => {
    renderPanel({ type: "Film", unit: "min", value: 0, total: 0 });

    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.getByText(/no runtime/i)).toBeInTheDocument();
  });
});
