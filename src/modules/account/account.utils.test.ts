import { describe, expect, it } from "vitest";

import { generateMcpKey } from "./account.utils";

describe("generateMcpKey", () => {
  it("creates a different 256-bit key each time", () => {
    const keys = Array.from({ length: 20 }, generateMcpKey);

    expect(new Set(keys).size).toBe(20);
    for (const key of keys) expect(key).toMatch(/^vee_sk_[0-9a-f]{64}$/);
  });
});
