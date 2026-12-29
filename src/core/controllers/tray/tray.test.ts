import { beforeEach, describe, expect, it, vi } from "vitest";

import * as models from "@/core/models/tray";

import { setTray, showWindow } from "./tray";
import { trayErrors } from "./tray.errors";

vi.mock("@/core/models/tray", () => ({
  setTray: vi.fn(),
  showWindow: vi.fn(),
}));

const choice = { staysOpen: true, openLabel: "Open Vee", quitLabel: "Quit" };

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("tray controller", () => {
  it("passes the choice on", async () => {
    expect(await setTray(choice)).toMatchObject({ payload: null });
    expect(models.setTray).toHaveBeenCalledWith(choice);
  });

  it("does not throw when the native side fails", async () => {
    vi.mocked(models.setTray).mockRejectedValue(new Error("ipc"));
    vi.mocked(models.showWindow).mockRejectedValue(new Error("ipc"));

    expect(await setTray(choice)).toEqual({ error: trayErrors.notChanged });
    expect(await showWindow()).toEqual({ error: trayErrors.notShown });
  });
});
