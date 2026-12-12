import { beforeEach, describe, expect, it, vi } from "vitest";

import { updateItem } from "@/core/controllers/items";
import { addProgress, getMonthMinutes } from "@/core/controllers/progress";
import type { IMediaItem } from "@/core/models/items";
import { createBlankItem, stepEpisodes } from "@/modules/library/rules";

import { trackProgress } from "./progress";

vi.mock("@/core/controllers/items", () => ({
  getItem: vi.fn(),
  updateItem: vi.fn(),
}));
vi.mock("@/core/controllers/progress", () => ({
  addProgress: vi.fn(),
  getMonthMinutes: vi.fn(),
}));

const item = {
  ...createBlankItem("media"),
  id: 1,
  uid: "one",
  title: "A",
  epDuration: 50,
} as IMediaItem;
const setMonthMinutes = vi.fn();
const track = (next: IMediaItem, from = item) =>
  trackProgress({ item: from, next, upsertItem: vi.fn(), setMonthMinutes });

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(updateItem).mockImplementation(async (next) => ({
    message: "",
    payload: next,
  }));
  vi.mocked(addProgress).mockImplementation(async (entry) => ({
    message: "",
    payload: entry,
  }));
  vi.mocked(getMonthMinutes).mockResolvedValue({ message: "", payload: 50 });
});

describe("trackProgress", () => {
  it("records the minutes of the step and refreshes the month", async () => {
    expect(await track(stepEpisodes(item, 1))).toEqual({ ok: true });

    expect(addProgress).toHaveBeenCalledWith({ itemUid: "one", minutes: 50 });
    expect(setMonthMinutes).toHaveBeenCalledWith(50);
  });

  it("takes the minutes back when the step is undone", async () => {
    const ahead = stepEpisodes(item, 1);

    await track(stepEpisodes(ahead, -1), ahead);

    expect(addProgress).toHaveBeenCalledWith({ itemUid: "one", minutes: -50 });
  });

  it("records nothing when the item could not be saved", async () => {
    vi.mocked(updateItem).mockResolvedValue({
      error: "Could not save the item",
    });

    expect(await track(stepEpisodes(item, 1))).toMatchObject({ ok: false });
    expect(addProgress).not.toHaveBeenCalled();
  });

  it("records nothing when the length is unknown", async () => {
    const unknown = { ...item, epDuration: 0 };

    expect(await track(stepEpisodes(unknown, 1), unknown)).toEqual({
      ok: true,
    });
    expect(addProgress).not.toHaveBeenCalled();
  });
});
