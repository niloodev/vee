import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { IGameItem } from "@/core/models/items";
import { createBlankItem } from "@/modules/library/rules";

import { LaunchPanel } from "./LaunchPanel";

const show = (change: Partial<IGameItem>) =>
  render(
    <LaunchPanel
      game={
        {
          ...createBlankItem("games"),
          title: "Portal 2",
          launcher: "steam://rungameid/620",
          ...change,
        } as IGameItem
      }
      onLaunch={() => {}}
    />,
  );

describe("LaunchPanel", () => {
  it("says why a game that is not installed cannot be played, and keeps its hours", () => {
    show({ status: "uninstalled", playtime: 733 });

    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByText(/^Not installed on this computer/)).toBeVisible();
    expect(screen.getByText("12h 13m played")).toBeVisible();
  });

  it("does not show time that was never counted", () => {
    show({ status: "installed", playtime: 0 });

    expect(screen.getByRole("button")).toBeEnabled();
    expect(screen.queryByText(/played/)).not.toBeInTheDocument();
  });
});
