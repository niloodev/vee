import { afterEach, describe, expect, it } from "vitest";

import { applyAccent } from "./applyAccent";

const accentOf = (domain: string) =>
  document.documentElement.style.getPropertyValue(`--vee-${domain}`);

describe("applyAccent", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("style");
  });

  it("sets the color of the domain", () => {
    applyAccent("games", "#ff8a4c");

    expect(accentOf("games")).toBe("#ff8a4c");
    expect(accentOf("media")).toBe("");
  });

  it("goes back to the default with an empty color", () => {
    applyAccent("media", "#ff8a4c");
    applyAccent("media", "");

    expect(accentOf("media")).toBe("");
  });

  it("accepts a color in capitals", () => {
    applyAccent("media", "#4EE98A");

    expect(accentOf("media")).toBe("#4EE98A");
  });

  it("refuses anything that is not a #rrggbb color", () => {
    applyAccent("media", "#ff8a4c");
    applyAccent("media", "red;position:fixed");

    expect(accentOf("media")).toBe("");
  });
});
