import { describe, expect, it } from "vitest";

import type { IMediaItem } from "@/core/models/items";
import { createBlankItem } from "@/modules/library/rules";

import { describeProgress } from "./ProgressPanel.utils";

const videos = {
  ...createBlankItem("media"),
  type: "Video series",
  unit: "videos",
  value: 3,
  total: 5,
} as IMediaItem;

describe("describeProgress", () => {
  it("says how much is left, in the singular when it is one", () => {
    expect(describeProgress(videos).footer).toEqual({
      en: "2 videos left",
      "pt-BR": "Faltam 2 vídeos",
    });
    expect(describeProgress({ ...videos, value: 4 }).footer).toEqual({
      en: "1 video left",
      "pt-BR": "Falta 1 vídeo",
    });
  });

  it("asks for the length of each one before counting hours", () => {
    expect(
      describeProgress({ ...videos, epDuration: 0 }).footer?.["pt-BR"],
    ).toContain("duração de cada vídeo");
  });

  it("has no footer when there is nothing left", () => {
    expect(describeProgress({ ...videos, value: 5 }).footer).toBeNull();
  });

  it("counts what was seen against the total", () => {
    const { bar } = describeProgress(videos);

    expect(bar).toMatchObject({ value: 3, max: 5 });
    expect(bar.text["pt-BR"]).toBe("3/5 vídeos");
  });

  it("shows a series with no total yet as ongoing, not as 0%", () => {
    const { bar, openEnded } = describeProgress({ ...videos, total: 0 });

    expect(bar.value).toBeUndefined();
    expect(bar.max).toBeUndefined();
    expect(bar.text).toBe(openEnded);
  });
});
