import { beforeEach, describe, expect, it, vi } from "vitest";

import * as controllers from "@/core/controllers/updates";
import { asWhole, inOrder } from "@/modules/library/services";
import type { UpdateState } from "@/modules/updates/store/updatesSlice";

import { cancelUpdate, installUpdate, lookForUpdate } from "./updates";

vi.mock("@/core/controllers/updates", async (importOriginal) => ({
  ...(await importOriginal<typeof controllers>()),
  findUpdate: vi.fn(),
  downloadUpdate: vi.fn(),
  installUpdate: vi.fn(),
}));

const { updateErrors } = controllers;
const update = { version: "1.5.0", notes: "" };
const done = { message: "", payload: null };

let states: UpdateState[] = [];
const setUpdateState = (state: UpdateState) => void states.push(state);
const start = () => installUpdate({ update, setUpdateState });

beforeEach(() => {
  states = [];
  vi.mocked(controllers.findUpdate).mockReset();
  vi.mocked(controllers.downloadUpdate).mockReset().mockResolvedValue(done);
  vi.mocked(controllers.installUpdate).mockReset().mockResolvedValue(done);
});

describe("lookForUpdate", () => {
  it("shares one check between those who ask at the same time", async () => {
    vi.mocked(controllers.findUpdate).mockResolvedValue({
      message: "",
      payload: update,
    });

    const answers = await Promise.all([lookForUpdate(), lookForUpdate()]);

    expect(answers).toEqual([
      { ok: true, update },
      { ok: true, update },
    ]);
    expect(controllers.findUpdate).toHaveBeenCalledTimes(1);
    await lookForUpdate();
    expect(controllers.findUpdate).toHaveBeenCalledTimes(2);
  });

  it("passes a failure on", async () => {
    vi.mocked(controllers.findUpdate).mockResolvedValue({
      error: updateErrors.notChecked,
    });

    expect(await lookForUpdate()).toEqual({
      ok: false,
      error: updateErrors.notChecked,
    });
  });
});

describe("installUpdate", () => {
  it("tells each new percentage once, and only when the size is known", async () => {
    vi.mocked(controllers.downloadUpdate).mockImplementation(
      async (_, tell) => {
        tell({ received: 0, total: null });
        tell({ received: 100, total: 1000 });
        tell({ received: 101, total: 1000 });
        tell({ received: 1000, total: 1000 });
        return done;
      },
    );

    await start();

    expect(states).toEqual([
      { status: "downloading", update, percent: null },
      { status: "downloading", update, percent: 10 },
      { status: "downloading", update, percent: 100 },
      { status: "installing", update },
    ]);
  });

  it("waits for the changes being saved before it closes the app", async () => {
    let finishWrite = () => {};
    const write = inOrder(
      () => new Promise<void>((resolve) => (finishWrite = resolve)),
    );

    const installing = start();
    await vi.waitFor(() =>
      expect(states.at(-1)).toMatchObject({ status: "installing" }),
    );
    expect(controllers.installUpdate).not.toHaveBeenCalled();

    finishWrite();
    await Promise.all([write, installing]);
    expect(controllers.installUpdate).toHaveBeenCalledTimes(1);
  });

  it("waits for the whole of an import, not for one item of it", async () => {
    let next = () => {};
    const pause = () => new Promise<void>((resolve) => (next = resolve));
    const importing = asWhole(async () => {
      await inOrder(pause);
      await pause();
    });

    const installing = start();
    await vi.waitFor(() =>
      expect(states.at(-1)).toMatchObject({ status: "installing" }),
    );
    next();
    await new Promise((resolve) => setTimeout(resolve));
    expect(controllers.installUpdate).not.toHaveBeenCalled();

    next();
    await Promise.all([importing, installing]);
    expect(controllers.installUpdate).toHaveBeenCalledTimes(1);
  });

  it("never installs what it could not trust", async () => {
    vi.mocked(controllers.downloadUpdate).mockResolvedValue({
      error: updateErrors.notTrusted,
    });

    await start();

    expect(controllers.installUpdate).not.toHaveBeenCalled();
    expect(states.at(-1)).toEqual({
      status: "failed",
      error: updateErrors.notTrusted,
      update,
    });
  });

  it("shows why the installer did not open", async () => {
    vi.mocked(controllers.installUpdate).mockResolvedValue({
      error: updateErrors.notInstalled,
    });

    await start();

    expect(states.at(-1)).toMatchObject({
      status: "failed",
      error: updateErrors.notInstalled,
    });
  });

  it("throws away a cancelled download, even after another one started", async () => {
    const finish: (() => void)[] = [];
    vi.mocked(controllers.downloadUpdate).mockImplementation(
      (_, tell) =>
        new Promise((resolve) =>
          finish.push(() => {
            tell({ received: 5, total: 10 });
            resolve(done);
          }),
        ),
    );

    const first = start();
    cancelUpdate({ update, setUpdateState });
    expect(states.at(-1)).toEqual({ status: "available", update });

    const second = start();
    finish[0]();
    await first;
    expect(states.at(-1)).toMatchObject({ percent: null });
    expect(controllers.installUpdate).not.toHaveBeenCalled();

    finish[1]();
    await second;
    expect(controllers.installUpdate).toHaveBeenCalledTimes(1);
  });
});
