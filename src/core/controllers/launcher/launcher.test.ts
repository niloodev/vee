import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/launcher";

import { launchGame, pickRom } from "./launcher";
import { launcherErrors } from "./launcher.errors";

vi.mock("@/core/models/launcher", () => ({
  launchGame: vi.fn(),
  pickRom: vi.fn(),
}));

const command = { program: "C:\\game.exe", args: [] };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("launcher controller", () => {
  it.each([
    ["notSupported", launcherErrors.notSupported],
    ["romNotFound", launcherErrors.romNotFound],
    ["needsAdmin", launcherErrors.needsAdmin],
    ["something new", launcherErrors.failed],
    [new Error("ipc"), launcherErrors.failed],
  ])("explains the native error %s", async (reason, message) => {
    vi.mocked(models.launchGame).mockRejectedValue(reason);

    expect(await launchGame(command)).toEqual({ error: message });
  });

  it("returns the picked file, or nothing when canceled", async () => {
    vi.mocked(models.pickRom).mockResolvedValueOnce("C:\\a.sfc");
    vi.mocked(models.pickRom).mockResolvedValueOnce(null);

    expect(await pickRom()).toMatchObject({ payload: "C:\\a.sfc" });
    expect(await pickRom()).toMatchObject({ payload: null });
  });
});
