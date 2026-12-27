import { describe, expect, it } from "vitest";

import type { IGameItem } from "@/core/models/items";

import { createBlankItem } from "./itemRules";
import {
  canLaunch,
  describeCommand,
  launchCommandOf,
  splitArgs,
  trustAfterImport,
} from "./launchRules";

const game = {
  ...createBlankItem("games"),
  title: "A",
  launcher: "D:\\Games\\a.exe",
} as IGameItem;

describe("splitArgs", () => {
  it.each([
    ["", []],
    ["  -a   -b ", ["-a", "-b"]],
    ['-L "my core.dll" -f', ["-L", "my core.dll", "-f"]],
    ['--path="C:\\my dir" ""', ["--path=C:\\my dir", ""]],
  ])("splits %s", (text, expected) => {
    expect(splitArgs(text)).toEqual(expected);
  });
});

describe("launchCommandOf", () => {
  it("runs the launcher with its own arguments, keeping a quoted path as one", () => {
    const launcherArgs = '-L "cores\\snes9x.dll" "D:\\My ROMs\\a.sfc"';

    expect(launchCommandOf({ ...game, launcherArgs })).toEqual({
      program: game.launcher,
      args: ["-L", "cores\\snes9x.dll", "D:\\My ROMs\\a.sfc"],
    });
  });
});

describe("canLaunch", () => {
  it("needs an installed game with a launcher", () => {
    expect(canLaunch(game)).toBe(true);
    expect(canLaunch({ ...game, launcher: "" })).toBe(false);
    expect(canLaunch({ ...game, status: "archived" })).toBe(false);
  });
});

describe("describeCommand", () => {
  it("quotes only what has spaces", () => {
    expect(
      describeCommand({ program: "C:\\a.exe", args: ["-f", "D:\\b c"] }),
    ).toBe('C:\\a.exe -f "D:\\b c"');
  });
});

describe("trustAfterImport", () => {
  const trusted = { ...game, launcherTrusted: true };

  it("never trusts what the file says", () => {
    expect(trustAfterImport(trusted).launcherTrusted).toBe(false);
  });

  it("keeps the trust only when nothing about the launch changed", () => {
    expect(trustAfterImport(game, trusted).launcherTrusted).toBe(true);
    for (const change of [
      { launcher: "D:\\other.exe" },
      { launcherArgs: "-x" },
    ])
      expect(
        trustAfterImport({ ...trusted, ...change }, trusted).launcherTrusted,
      ).toBe(false);
  });
});
