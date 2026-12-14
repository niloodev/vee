import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { createBlankItem } from "@/modules/library/rules";
import { AppStoreProvider } from "@/modules/shell/store/appSlice";

import { CoverButton } from "./CoverButton";
import type { CoverButtonProps } from "./CoverButton.types";

const renderButton = (props: Partial<CoverButtonProps> = {}) =>
  render(
    <AppStoreProvider>
      <CoverButton
        item={{ ...createBlankItem("games"), title: "Celeste" }}
        onPick={vi.fn()}
        {...props}
      />
    </AppStoreProvider>,
  );

describe("CoverButton", () => {
  it("shows a short label and opens the search", async () => {
    renderButton();

    const button = screen.getByRole("button", { name: "Search cover" });
    expect(button).toHaveTextContent("Search");

    await userEvent.click(button);

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("keeps only the icon in a compact bar, still named for a screen reader", async () => {
    renderButton({ shape: "icon", isIconOnly: true });

    const button = screen.getByRole("button", { name: "Search icon" });
    expect(button).not.toHaveTextContent("Search");

    await userEvent.click(button);

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});
