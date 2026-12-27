import { describe, expect, it } from "vitest";

import { withoutEmulator } from "./emulatedGame";
import { splitArgs } from "./launchRules";

const ROM = "D:\\My ROMs\\Chrono Trigger.sfc";
const emulated = {
  domain: "games",
  gameType: "Emulated",
  launcher: ROM,
  emulator: "C:\\mgba.exe",
  launcherArgs: "",
};

describe("withoutEmulator", () => {
  it.each([
    ["", [ROM]],
    ["-f", ["-f", ROM]],
    ['-L "my core.dll" "{rom}"', ["-L", "my core.dll", ROM]],
    ["-L core.dll {rom} -f", ["-L", "core.dll", ROM, "-f"]],
    ["--rom={rom}", [`--rom=${ROM}`]],
    ['"--rom={rom}" -f', [`--rom=${ROM}`, "-f"]],
  ])("keeps the command of %s", (launcherArgs, args) => {
    const game = withoutEmulator({ ...emulated, launcherArgs });

    expect(game.launcher).toBe("C:\\mgba.exe");
    expect(splitArgs(String(game.launcherArgs))).toEqual(args);
  });

  it("leaves only the emulator to choose when the game had none", () => {
    expect(withoutEmulator({ ...emulated, emulator: "" })).toMatchObject({
      launcher: "",
      launcherArgs: `"${ROM}"`,
    });
  });

  it("drops the place of a ROM that was never chosen", () => {
    expect(
      withoutEmulator({
        ...emulated,
        launcher: "",
        launcherArgs: '-f "{rom}"',
      }),
    ).toMatchObject({ launcher: "C:\\mgba.exe", launcherArgs: "-f" });
  });

  it("keeps a path with signs that mean something to a replacement", () => {
    const launcher = "D:\\Ca$$h $&.sfc";

    expect(
      withoutEmulator({ ...emulated, launcher, launcherArgs: "{rom}" }),
    ).toMatchObject({ launcherArgs: `"${launcher}"` });
  });

  it("does not build a command from what is too long for an item", () => {
    const huge = { ...emulated, launcherArgs: "{rom}".repeat(1000) };

    expect(withoutEmulator(huge)).toBe(huge);
  });

  it("does not touch anything else", () => {
    for (const raw of [
      { ...emulated, gameType: "Native" },
      { ...emulated, domain: "media" },
      { domain: "games" },
    ])
      expect(withoutEmulator(raw)).toBe(raw);
  });
});
