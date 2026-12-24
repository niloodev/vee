import { describe, expect, it } from "vitest";

import { toNotesSections } from "./updates.utils";

describe("toNotesSections", () => {
  it("splits a CHANGELOG version into titled lists", () => {
    const notes = [
      "",
      "### Added",
      "",
      "- A **menu** on `right click`,",
      "  also on a long press.",
      "- Undo.",
      "",
      "### Fixed",
      "- A crash.",
    ].join("\r\n");

    const [added, fixed] = toNotesSections(notes);

    expect(added.title?.["pt-BR"]).toBe("Novo");
    expect(added.items).toEqual([
      "A menu on right click, also on a long press.",
      "Undo.",
    ]);
    expect(fixed.title?.en).toBe("Fixed");
    expect(fixed.items).toEqual(["A crash."]);
  });

  it("keeps an unknown title and text without a list, and drops empty sections", () => {
    const sections = toNotesSections(
      "First words.\n\n## Thanks\nTo you.\n### Added",
    );

    expect(
      sections.map(({ title, lang, items }) => [title?.en, lang, items]),
    ).toEqual([
      [undefined, undefined, ["First words."]],
      ["Thanks", "en", ["To you."]],
    ]);
    expect(toNotesSections("")).toEqual([]);
  });
});
