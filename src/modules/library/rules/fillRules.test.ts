import { describe, expect, it } from "vitest";

import type { IGameItem } from "@/core/models/items";

import { fillGame } from "./fillRules";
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
    const filled = { icon: "old", launcherArgs: "-old" };

    expect(
      fillGame(
        { ...blank, ...filled },
        { icon: "", launcherArgs: "-w" },
        filled,
      ),
    ).toEqual({ icon: "", launcherArgs: "-w" });
  });
});
