import { expect, it } from "vitest";

import { itemBorder } from "./itemBorder";

it("uses the color of the item, and the plain border without one", () => {
  expect(itemBorder("#a06bff").style).toEqual({ "--item-color": "#a06bff" });
  expect(itemBorder("#a06bff").className).toContain("--item-color");
  expect(itemBorder().className).not.toContain("--item-color");
  expect(itemBorder("", { plain: "plain" }).className).toBe("plain");
  expect(itemBorder("#a06bff").className).toContain("hover:");
  expect(itemBorder("#a06bff", { isStill: true }).className).not.toContain(
    "hover:",
  );
});
