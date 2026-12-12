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
const rom: IGameItem = {
  ...game,
  gameType: "Emulated",
  launcher: "D:\\My ROMs\\Chrono Trigger.sfc",
};
const none = { emulator: "", emulatorArgs: "" };
const retroarch = {
  emulator: "C:\\RetroArch\\retroarch.exe",
  emulatorArgs: '-L "cores\\snes9x.dll" "{rom}"',
};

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
  it("runs a native game with its own arguments", () => {
    expect(launchCommandOf({ ...game, launcherArgs: "-w" }, none)).toEqual({
      ok: true,
      command: { program: game.launcher, args: ["-w"] },
    });
  });

  it("runs a ROM in the default emulator, as a single argument", () => {
    expect(launchCommandOf(rom, retroarch)).toEqual({
      ok: true,
      command: {
        program: retroarch.emulator,
        args: ["-L", "cores\\snes9x.dll", rom.launcher],
        rom: rom.launcher,
      },
    });
  });

  it("prefers the emulator of the game and adds the ROM when it is missing", () => {
    const own = { ...rom, emulator: "C:\\mgba.exe", launcherArgs: "-f" };

    expect(launchCommandOf(own, retroarch)).toMatchObject({
      command: { program: "C:\\mgba.exe", args: ["-f", rom.launcher] },
    });
  });

  it("asks for an emulator when there is none", () => {
    expect(launchCommandOf(rom, none)).toMatchObject({ ok: false });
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
      { emulator: "D:\\other.exe" },
      { launcherArgs: "-x" },
      { gameType: "Emulated" as const },
    ])
      expect(
        trustAfterImport({ ...trusted, ...change }, trusted).launcherTrusted,
      ).toBe(false);
  });
});
