import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/launcher";

import { launchGame, pickFile } from "./launcher";
import { launcherErrors } from "./launcher.errors";

vi.mock("@/core/models/launcher", () => ({
  launchGame: vi.fn(),
  pickFile: vi.fn(),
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
    vi.mocked(models.pickFile).mockResolvedValueOnce("C:\\a.exe");
    vi.mocked(models.pickFile).mockResolvedValueOnce(null);

    expect(await pickFile("program")).toMatchObject({ payload: "C:\\a.exe" });
    expect(await pickFile("program")).toMatchObject({ payload: null });
  });
});
