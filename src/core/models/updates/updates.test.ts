import { beforeEach, describe, expect, it, vi } from "vitest";

import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { check } from "@tauri-apps/plugin-updater";
import type { DownloadEvent, Update } from "@tauri-apps/plugin-updater";

import { availableUpdateSchema } from "./updates.schemas";
import { MAX_NOTES } from "./updates.constants";

vi.mock("@tauri-apps/api/app", () => ({ getVersion: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/plugin-updater", () => ({ check: vi.fn() }));

const nothing = () => {};

const updateOf = (version: string, events: DownloadEvent[] = []) => {
  const update = {
    version,
    body: "### Added",
    close: vi.fn(async () => {}),
    install: vi.fn(async () => {}),
    download: vi.fn(async (onEvent: (event: DownloadEvent) => void) =>
      events.forEach(onEvent),
    ),
  };
  vi.mocked(check).mockResolvedValueOnce(update as unknown as Update);
  return update;
};

const load = () => import("./updates");

beforeEach(() => {
  vi.resetModules();
  vi.mocked(check).mockReset();
});

describe("updates model", () => {
  it("tells the version and if this copy updates itself", async () => {
    const { getAppRelease } = await load();
    vi.mocked(getVersion).mockResolvedValue("1.4.0");
    vi.mocked(invoke).mockResolvedValue(true);

    expect(await getAppRelease()).toEqual({
      version: "1.4.0",
      canUpdate: true,
    });
    expect(invoke).toHaveBeenCalledWith("updates_supported");
  });

  it("finds nothing when the app is current, and then has nothing to install", async () => {
    const { findUpdate, downloadUpdate, installUpdate } = await load();
    vi.mocked(check).mockResolvedValueOnce(null);

    expect(await findUpdate()).toBeNull();
    await expect(downloadUpdate("1.5.0", nothing)).rejects.toThrow(
      "not offered",
    );
    await expect(installUpdate()).rejects.toThrow("No update");
  });

  it("lets go of the update of an earlier check", async () => {
    const { findUpdate, downloadUpdate, installUpdate } = await load();
    const first = updateOf("1.5.0");
    const second = updateOf("1.6.0");

    await findUpdate();
    expect(await findUpdate()).toEqual({
      version: "1.6.0",
      notes: "### Added",
    });
    await downloadUpdate("1.6.0", nothing);
    await installUpdate();

    expect(first.close).toHaveBeenCalled();
    expect(first.install).not.toHaveBeenCalled();
    expect(second.install).toHaveBeenCalled();
  });

  it("adds up the pieces of the download, with and without a total", async () => {
    const { findUpdate, downloadUpdate } = await load();
    const pieces: DownloadEvent[] = [
      { event: "Progress", data: { chunkLength: 30 } },
      { event: "Progress", data: { chunkLength: 70 } },
      { event: "Finished" },
    ];

    updateOf("1.5.0", [
      { event: "Started", data: { contentLength: 100 } },
      ...pieces,
    ]);
    await findUpdate();
    const known = vi.fn();
    await downloadUpdate("1.5.0", known);
    expect(known.mock.calls.map(([progress]) => progress)).toEqual([
      { received: 0, total: 100 },
      { received: 30, total: 100 },
      { received: 100, total: 100 },
    ]);

    updateOf("1.6.0", [{ event: "Started", data: {} }, ...pieces]);
    await findUpdate();
    const unknown = vi.fn();
    await downloadUpdate("1.6.0", unknown);
    expect(unknown).toHaveBeenLastCalledWith({ received: 100, total: null });
  });

  it("installs what was downloaded, even if a check answers in the middle", async () => {
    const { findUpdate, downloadUpdate, installUpdate } = await load();
    const first = updateOf("1.5.0");
    await findUpdate();
    await downloadUpdate("1.5.0", nothing);
    const second = updateOf("1.6.0");
    await findUpdate();
    await installUpdate();

    expect(first.close).not.toHaveBeenCalled();
    expect(first.install).toHaveBeenCalled();
    expect(second.install).not.toHaveBeenCalled();
  });

  it("goes on with the download that runs when asked again, and starts over after a failure", async () => {
    const { findUpdate, downloadUpdate } = await load();
    const update = updateOf("1.5.0");
    let tell: (event: DownloadEvent) => void = nothing;
    let fail = nothing;
    update.download.mockImplementationOnce((onEvent) => {
      tell = onEvent;
      return new Promise((_, reject) => {
        fail = () => reject(new Error("offline"));
      });
    });
    await findUpdate();
    const early = vi.fn();
    const late = vi.fn();
    const first = downloadUpdate("1.5.0", early);
    await vi.waitFor(() => expect(update.download).toHaveBeenCalled());
    tell({ event: "Started", data: { contentLength: 100 } });
    const second = downloadUpdate("1.5.0", late);
    tell({ event: "Progress", data: { chunkLength: 40 } });

    expect(update.download).toHaveBeenCalledTimes(1);
    expect(early).toHaveBeenLastCalledWith({ received: 0, total: 100 });
    expect(late.mock.calls.map(([progress]) => progress)).toEqual([
      { received: 0, total: 100 },
      { received: 40, total: 100 },
    ]);

    fail();
    await expect(first).rejects.toThrow("offline");
    await expect(second).rejects.toThrow("offline");
    await downloadUpdate("1.5.0", nothing);
    expect(update.download).toHaveBeenCalledTimes(2);
  });

  it("brings the window back when Windows refuses the installer, and can try again", async () => {
    const { findUpdate, downloadUpdate, installUpdate } = await load();
    vi.mocked(invoke).mockClear().mockResolvedValue(undefined);
    const refused = updateOf("1.5.0");
    refused.install.mockRejectedValue(new Error("blocked"));
    await findUpdate();
    await downloadUpdate("1.5.0", nothing);

    await expect(installUpdate()).rejects.toThrow("blocked");
    expect(invoke).toHaveBeenCalledWith("show_window");

    const again = updateOf("1.5.0");
    await downloadUpdate("1.5.0", nothing);
    await installUpdate();
    expect(refused.download).toHaveBeenCalledTimes(1);
    expect(again.install).toHaveBeenCalled();
  });
});

describe("availableUpdateSchema", () => {
  it("takes a release and a pre-release", () => {
    for (const version of ["1.5.0", "1.5.0-rc.1", "2.0.0+build.7"])
      expect(availableUpdateSchema.parse({ version, notes: "x" })).toEqual({
        version,
        notes: "x",
      });
  });

  it("refuses a version that is not one", () => {
    for (const version of ["", "1.5", "v1.5.0", "1.5.0 <b>", "1".repeat(70)])
      expect(availableUpdateSchema.safeParse({ version }).success).toBe(false);
  });

  it("cuts endless notes and does without missing ones", () => {
    const parse = (notes: unknown) =>
      availableUpdateSchema.parse({ version: "1.5.0", notes }).notes;

    expect(parse("a".repeat(MAX_NOTES + 5))).toHaveLength(MAX_NOTES);
    expect(parse(undefined)).toBe("");
    expect(parse({ html: "<b>" })).toBe("");
  });
});
