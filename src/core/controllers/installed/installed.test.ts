import { invoke } from "@tauri-apps/api/core";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { listInstalledGames, pickProgram, readProgramImages } from ".";
import { installedErrors } from "./installed.errors";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

const game = {
  name: "Celeste",
  source: "steam",
  program: "steam://rungameid/504230",
  args: "",
};

beforeEach(() => {
  vi.mocked(invoke).mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("installed controller", () => {
  it("lists the games and leaves out what is not valid", async () => {
    vi.mocked(invoke).mockResolvedValue([game, { ...game, program: "" }, null]);

    expect(await listInstalledGames()).toMatchObject({ payload: [game] });
  });

  it("explains a list that could not be read", async () => {
    vi.mocked(invoke).mockRejectedValue(new Error("ipc"));

    expect(await listInstalledGames()).toEqual({
      error: installedErrors.gamesNotListed,
    });
  });

  it("returns the picked program, or nothing when canceled", async () => {
    vi.mocked(invoke).mockResolvedValueOnce({
      program: "C:\\a.exe",
      args: "-w",
    });
    vi.mocked(invoke).mockResolvedValueOnce(null);

    expect(await pickProgram()).toMatchObject({
      payload: { program: "C:\\a.exe", args: "-w" },
    });
    expect(await pickProgram()).toMatchObject({ payload: null });
  });

  it.each([
    ["notSupported", installedErrors.notSupported],
    ["pickerNotOpened", installedErrors.pickerNotOpened],
    [new Error("ipc"), installedErrors.pickerNotOpened],
  ])("explains the native error %s", async (reason, error) => {
    vi.mocked(invoke).mockRejectedValue(reason);

    expect(await pickProgram()).toEqual({ error });
  });

  it("accepts only images from this computer", async () => {
    const icon = "data:image/png;base64,AAAA";
    vi.mocked(invoke).mockResolvedValueOnce({ icon, cover: null });
    expect(await readProgramImages("C:\\a.exe")).toMatchObject({
      payload: { icon, cover: null },
    });

    vi.mocked(invoke).mockResolvedValueOnce({
      icon: "https://example.com/a.png",
      cover: null,
    });
    expect(await readProgramImages("C:\\a.exe")).toEqual({
      error: installedErrors.imagesNotRead,
    });
  });
});
