import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/mcp";

import { startServer, stopServer } from "./mcp";
import { mcpErrors } from "./mcp.errors";

vi.mock("@/core/models/mcp", () => ({
  listenRequests: vi.fn(),
  startServer: vi.fn(),
  stopServer: vi.fn(),
}));

const silence = vi.fn();
const request = { id: 1, tool: "a", arguments: {} };
const start = (answer = vi.fn()) => startServer("key", [], answer);

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(models.listenRequests).mockResolvedValue(silence);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("mcp controller", () => {
  it("listens before the server starts, and stops listening with it", async () => {
    expect(await start()).toMatchObject({ payload: null });
    expect(
      vi.mocked(models.listenRequests).mock.invocationCallOrder[0],
    ).toBeLessThan(vi.mocked(models.startServer).mock.invocationCallOrder[0]);

    await stopServer();
    expect(silence).toHaveBeenCalledTimes(1);
  });

  it("explains a busy port and stops listening", async () => {
    vi.mocked(models.startServer).mockRejectedValue("portInUse");

    expect(await start()).toEqual({ error: mcpErrors.portInUse });
    expect(silence).toHaveBeenCalled();
  });

  it("answers with an error when a tool breaks", async () => {
    await start(vi.fn().mockRejectedValue(new Error("boom")));
    const [answer] = vi.mocked(models.listenRequests).mock.calls[0];

    expect(await answer(request)).toEqual({
      error: "Vee could not run this tool",
    });
  });
});
