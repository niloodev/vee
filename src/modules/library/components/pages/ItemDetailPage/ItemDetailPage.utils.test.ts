import { describe, expect, it } from "vitest";

import { titleSizeOf } from "./ItemDetailPage.utils";

describe("titleSizeOf", () => {
  it.each([
    ["Dark", "text-[56px]"],
    ["x".repeat(40), "text-[56px]"],
    ["x".repeat(41), "text-[40px]"],
    ["x".repeat(90), "text-[40px]"],
    ["x".repeat(91), "text-[32px]"],
  ])("sizes a title of %#", (title, className) => {
    expect(titleSizeOf(title)).toBe(className);
  });
});
