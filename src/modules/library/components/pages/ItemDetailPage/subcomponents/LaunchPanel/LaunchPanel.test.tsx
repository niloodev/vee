import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { IGameItem } from "@/core/models/items";
import { createBlankItem } from "@/modules/library/rules";

import { LaunchPanel } from "./LaunchPanel";

const show = (change: Partial<IGameItem>, isFollowed = false) =>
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
      isFollowed={isFollowed}
      onLaunch={() => {}}
      onShortcuts={() => {}}
    />,
  );

describe("LaunchPanel", () => {
  it("says why a game that is not installed cannot be played, and keeps its hours", () => {
    show({ status: "uninstalled", playtime: 733 });

    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByText(/^Not installed on this computer/)).toBeVisible();
    expect(screen.getByText("12h 13m played")).toBeVisible();
  });

  it("does not ask for a change that a connected service makes by itself", () => {
    show({ status: "uninstalled" }, true);

    expect(screen.getByText(/Vee changes the status/)).toBeVisible();
    expect(screen.queryByText(/change the status to play/)).toBeNull();
  });

  it("shows what will run, with the ROM of an emulator", () => {
    show({
      status: "installed",
      launcher: "C:\\mgba.exe",
      launcherArgs: '-f "D:\\My ROMs\\a.gba"',
    });

    expect(
      screen.getByText('C:\\mgba.exe -f "D:\\My ROMs\\a.gba"'),
    ).toBeVisible();
  });

  it("does not show time that was never counted", () => {
    show({ status: "installed", playtime: 0 });

    expect(screen.getByRole("button")).toBeEnabled();
    expect(screen.queryByText(/played/)).not.toBeInTheDocument();
  });
});
