import { describe, expect, it } from "vitest";

import type { IMediaItem } from "@/core/models/items";

import { createBlankItem } from "./itemRules";
import {
  finishFilm,
  minutesWatched,
  progressLabel,
  stepEpisodes,
  stepMinutes,
} from "./progressRules";

const series = {
  ...createBlankItem("media"),
  status: "watching",
  value: 3,
  total: 10,
  epMinute: 20,
  epDuration: 50,
} as IMediaItem;
const film: IMediaItem = {
  ...series,
  type: "Film",
  value: 30,
  total: 120,
  unit: "min",
  epMinute: 0,
  epDuration: 0,
};

describe("stepEpisodes", () => {
  it("goes to the start of the next episode", () => {
    expect(stepEpisodes(series, 1)).toMatchObject({ value: 4, epMinute: 0 });
  });

  it("completes at the last episode and reopens when going back", () => {
    const done = stepEpisodes({ ...series, value: 9 }, 1);
    expect(done).toMatchObject({ value: 10, status: "completed" });
    expect(stepEpisodes(done, 1).value).toBe(10);
    expect(stepEpisodes(done, -1)).toMatchObject({
      value: 9,
      status: "watching",
    });
  });

  it("starts a backlog title and has no end without a total", () => {
    const podcast = {
      ...series,
      status: "backlog",
      value: 0,
      total: 0,
    } as const;

    expect(stepEpisodes(podcast, 1)).toMatchObject({
      value: 1,
      status: "watching",
    });
    expect(stepEpisodes(podcast, -1)).toMatchObject({
      value: 0,
      status: "backlog",
    });
  });
});

describe("stepMinutes", () => {
  it("moves inside the episode", () => {
    expect(stepMinutes(series, 10)).toMatchObject({ value: 3, epMinute: 30 });
  });

  it("crosses to the next and to the previous episode", () => {
    expect(stepMinutes({ ...series, epMinute: 45 }, 10)).toMatchObject({
      value: 4,
      epMinute: 5,
    });
    expect(stepMinutes({ ...series, epMinute: 3 }, -5)).toMatchObject({
      value: 2,
      epMinute: 48,
    });
  });

  it("stops at both ends", () => {
    const last = { ...series, value: 9, epMinute: 45 };
    expect(stepMinutes(last, 10)).toMatchObject({
      value: 10,
      epMinute: 0,
      status: "completed",
    });
    const first = { ...series, value: 0, epMinute: 3 };
    expect(stepMinutes(first, -5)).toMatchObject({ value: 0, epMinute: 0 });
  });

  it("only moves the position when the episode length is unknown", () => {
    expect(stepMinutes({ ...series, epDuration: 0 }, 60)).toMatchObject({
      value: 3,
      epMinute: 80,
    });
  });

  it("moves a film and completes it at the end", () => {
    expect(stepMinutes(film, 10)).toMatchObject({ value: 40 });
    expect(stepMinutes({ ...film, value: 115 }, 10)).toMatchObject({
      value: 120,
      status: "completed",
    });
    expect(finishFilm(film)).toMatchObject({ value: 120, status: "completed" });
  });

  it("keeps the minutes of a film with no known runtime when it is finished", () => {
    expect(finishFilm({ ...film, value: 90, total: 0 })).toMatchObject({
      value: 90,
      status: "completed",
    });
  });

  it("is not completed any more when it goes back to the start", () => {
    const done = { ...film, value: 120, status: "completed" } as const;

    expect(stepMinutes(done, -200)).toMatchObject({
      value: 0,
      status: "backlog",
    });
  });
});

describe("minutesWatched", () => {
  it("adds finished episodes and the current position", () => {
    expect(minutesWatched(series)).toBe(170);
    expect(minutesWatched(film)).toBe(30);
  });

  it("counts nothing while the episode length is unknown", () => {
    const unknown = { ...series, epDuration: 0 };

    expect(minutesWatched(stepMinutes(unknown, 10))).toBe(0);
    expect(minutesWatched(stepEpisodes(unknown, 1))).toBe(0);
  });

  it("counts only what was left when an episode is finished", () => {
    const next = stepEpisodes(series, 1);

    expect(minutesWatched(next) - minutesWatched(series)).toBe(30);
  });
});

describe("progressLabel", () => {
  it.each([
    [series, "Next: 4 of 10"],
    [{ ...series, value: 10 }, "10 eps"],
    [{ ...series, total: 0 }, "3 eps so far"],
    [{ ...series, total: 0, value: 0 }, "Not started"],
    [film, "2h 0m"],
    [{ ...film, total: 45 }, "45m"],
    [{ ...film, total: 0 }, "Film"],
  ])("describes the progress (%#)", (item, label) => {
    expect(progressLabel(item).en).toBe(label);
  });

  it.each([
    [series, "Próximo: 4 de 10"],
    [{ ...series, total: 0, value: 1 }, "1 ep até agora"],
    [{ ...series, total: 0, value: 0 }, "Não começou"],
  ])("describes it in Portuguese (%#)", (item, label) => {
    expect(progressLabel(item)["pt-BR"]).toBe(label);
  });
});
