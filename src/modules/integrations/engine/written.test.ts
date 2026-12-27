import { describe, expect, it } from "vitest";

import type { IGameItem, IMediaItem } from "@/core/models/items";
import type { TitleDetails } from "@/modules/integrations/integrations.types";
import { createBlankItem } from "@/modules/library/rules";

import { completeItem, writtenIn } from "./written";

const RIGHT: TitleDetails = {
  title: "Right",
  year: 2011,
  genres: ["Right"],
  summary: "Right",
  developer: "Right",
  publisher: "Right",
  cover: "right",
  banner: "right",
  icon: "right",
  total: 0,
  epDuration: 0,
  value: 0,
  epMinute: 0,
  isWatched: false,
  isComplete: true,
};

describe("completing what a fallback wrote", () => {
  it("tells the cover of the person from its own, even with the same size", () => {
    const item = {
      ...createBlankItem("media"),
      title: "Dark",
      cover: "AAAA",
      banner: "AAAA",
    } as IMediaItem;
    const written = writtenIn(item);

    expect(
      completeItem({ ...item, cover: "BBBB" }, written, RIGHT),
    ).toMatchObject({ cover: "BBBB", banner: "right", synopsis: "Right" });
  });

  it("fills the empty facts of a game and keeps the ones of the person", () => {
    const game = { ...createBlankItem("games"), title: "Portal" } as IGameItem;
    const written = writtenIn(game);

    expect(completeItem(game, written, RIGHT)).toMatchObject({
      year: 2011,
      icon: "right",
      developer: "Right",
      publisher: "Right",
      description: "Right",
    });
    const mine = { year: 1999, icon: "mine", developer: "Mine" };
    expect(completeItem({ ...game, ...mine }, written, RIGHT)).toMatchObject(
      mine,
    );
  });
});
