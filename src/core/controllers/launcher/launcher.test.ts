import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/launcher";

import { launchGame } from "./launcher";
import { launcherErrors } from "./launcher.errors";

vi.mock("@/core/models/launcher", () => ({
  launchGame: vi.fn(),
}));

const command = { program: "C:\\game.exe", args: [] };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("launcher controller", () => {
  it.each([
    ["notSupported", launcherErrors.notSupported],
    ["programNotFound", launcherErrors.programNotFound],
    ["needsAdmin", launcherErrors.needsAdmin],
    ["something new", launcherErrors.failed],
    [new Error("ipc"), launcherErrors.failed],
  ])("explains the native error %s", async (reason, message) => {
    vi.mocked(models.launchGame).mockRejectedValue(reason);

    expect(await launchGame(command)).toEqual({ error: message });
  });
});
