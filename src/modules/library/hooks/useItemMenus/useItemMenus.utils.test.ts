import { describe, expect, it } from "vitest";

import type { IMediaItem } from "@/core/models/items";
import {
  changeStatus,
  createBlankItem,
  finishFilm,
  stepEpisodes,
} from "@/modules/library/rules";

import { describeChange, shortTitle } from "./useItemMenus.utils";

const series = {
  ...createBlankItem("media"),
  title: "Alpha",
  status: "watching",
  value: 3,
  total: 5,
} as IMediaItem;

describe("describeChange", () => {
  it("names the new status", () => {
    const dropped = changeStatus(series, "dropped");
    expect(describeChange({ previous: series, item: dropped })["pt-BR"]).toBe(
      "Estado: Abandonado",
    );
    expect(
      describeChange({
        previous: series,
        item: changeStatus(series, "archived"),
      }).en,
    ).toBe("Moved to Archived");
  });

  it("says where the series is now, or that it ended", () => {
    expect(
      describeChange({ previous: series, item: stepEpisodes(series, 1) }).en,
    ).toBe("Now on episode 5");
    expect(
      describeChange({ previous: series, item: stepEpisodes(series, 2) }).en,
    ).toBe("Status: Completed");
  });

  it("names the status of a game, even when it did not change", () => {
    const game = createBlankItem("games");
    expect(describeChange({ previous: game, item: game }).en).toBe(
      "Status: Installed",
    );
  });

  it("speaks of a film that was already completed as watched", () => {
    const film: IMediaItem = { ...series, type: "Film", status: "completed" };
    expect(describeChange({ previous: film, item: finishFilm(film) }).en).toBe(
      "Marked as watched",
    );
  });
});

describe("shortTitle", () => {
  it("cuts only a long title", () => {
    expect(shortTitle("Alpha")).toBe("Alpha");
    expect(shortTitle("a".repeat(300))).toHaveLength(60);
  });
});
