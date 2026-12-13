import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { DomainScope } from "./DomainScope";

function GamesButton() {
  const { setActiveModule } = useApp();
  return (
    <button type="button" onClick={() => setActiveModule("games", "library")}>
      games
    </button>
  );
}

const renderScope = () =>
  render(
    <AppStoreProvider>
      <DomainScope>
        <GamesButton />
      </DomainScope>
    </AppStoreProvider>,
  );

const scope = () => screen.getByRole("button").closest("[data-domain]");

describe("DomainScope", () => {
  it("lights its children with the media accent by default", () => {
    renderScope();

    expect(scope()).toHaveAttribute("data-domain", "media");
    expect(scope()).toHaveAttribute("data-accent", "custom");
  });

  it("follows the active domain", async () => {
    renderScope();

    await userEvent.click(screen.getByRole("button"));

    expect(scope()).toHaveAttribute("data-domain", "games");
  });
});
