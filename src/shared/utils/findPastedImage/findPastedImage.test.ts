import type { ClipboardEvent } from "react";
import { describe, expect, it } from "vitest";

import { findPastedImage } from "./findPastedImage";

const pasted = (files: File[], text: string, target: EventTarget) =>
  ({
    clipboardData: { files, getData: () => text },
    target,
  }) as unknown as ClipboardEvent;

describe("findPastedImage", () => {
  it("finds the image among the pasted files", () => {
    const image = new File(["x"], "a.png", { type: "image/png" });
    const note = new File(["x"], "a.txt", { type: "text/plain" });

    expect(
      findPastedImage(pasted([note, image], "", document.body)).image,
    ).toBe(image);
  });

  it("tells text typed into a field from a paste with nothing useful", () => {
    const field = document.createElement("input");

    expect(findPastedImage(pasted([], "Alien", field))).toEqual({
      image: null,
      isTypingText: true,
    });
    expect(
      findPastedImage(pasted([], "Alien", document.body)).isTypingText,
    ).toBe(false);
  });
});
