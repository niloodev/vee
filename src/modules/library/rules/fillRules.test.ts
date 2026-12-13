import { describe, expect, it } from "vitest";

import type { IGameItem } from "@/core/models/items";

import { argsForProgram, fillGame } from "./fillRules";
import { createBlankItem } from "./itemRules";

const blank = createBlankItem("games") as IGameItem;

describe("fillGame", () => {
  it("fills what is empty and ignores what was not found", () => {
    expect(fillGame(blank, { title: "Celeste", icon: "new" }, {})).toEqual({
      title: "Celeste",
      icon: "new",
    });
  });

  it("never replaces what the person chose", () => {
    const mine = { ...blank, title: "Mine", icon: "my icon" };

    expect(
      fillGame(mine, { title: "Celeste", icon: "new", cover: "c" }, {}),
    ).toEqual({ cover: "c" });
  });

  it("replaces, or clears, what came from another program", () => {
    const filled = { icon: "old", title: "Old" };

    expect(
      fillGame({ ...blank, ...filled }, { icon: "", title: "New" }, filled),
    ).toEqual({ icon: "", title: "New" });
  });
});

describe("argsForProgram", () => {
  const game = {
    ...blank,
    launcher: "D:\\Games\\a.exe",
    launcherArgs: "-windowed",
  };

  it.each([
    ["brings its own", { program: "E:\\b.exe", args: "-b" }, "-b"],
    ["is another one", { program: "E:\\b.exe", args: "" }, ""],
    ["only moved", { program: "E:\\New\\A.exe", args: "" }, "-windowed"],
  ])("chooses the arguments when the program %s", (_name, picked, args) => {
    expect(argsForProgram(game, picked)).toBe(args);
  });

  it("keeps what was typed before there was a program", () => {
    expect(
      argsForProgram({ ...game, launcher: "" }, { program: "b.exe", args: "" }),
    ).toBe("-windowed");
  });
});
