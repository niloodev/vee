import { describe, expect, it, vi } from "vitest";

import { whenClosed } from "./whenClosed";

describe("whenClosed", () => {
  it("closes only when the layer closes", () => {
    const close = vi.fn();
    const onOpenChange = whenClosed(close);

    onOpenChange(true);
    expect(close).not.toHaveBeenCalled();

    onOpenChange(false);
    expect(close).toHaveBeenCalledOnce();
  });
});
