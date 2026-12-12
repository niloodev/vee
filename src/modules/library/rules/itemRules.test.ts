import { describe, expect, it } from "vitest";

import type { IGameItem, IMediaItem } from "@/core/models/items";
import { itemSchema } from "@/core/models/items";

import {
  changeStatus,
  createBlankItem,
  normalizeItem,
  restoreItem,
} from "./itemRules";

const media = {
  ...createBlankItem("media"),
  title: "A title",
} as IMediaItem;
const game = { ...createBlankItem("games"), title: "A game" } as IGameItem;

describe("item rules", () => {
  it("starts from an item that is valid once it has a title", () => {
    expect(itemSchema.safeParse(media).success).toBe(true);
    expect(itemSchema.safeParse(game).success).toBe(true);
  });

  it("derives the unit from the type", () => {
    const unitOf = (type: IMediaItem["type"]) =>
      (normalizeItem({ ...media, type }) as IMediaItem).unit;

    expect(unitOf("Series")).toBe("eps");
    expect(unitOf("Podcast")).toBe("eps");
    expect(unitOf("Video series")).toBe("videos");
    expect(unitOf("Film")).toBe("min");
  });

  it("keeps progress inside the totals", () => {
    expect(
      normalizeItem({
        ...media,
        value: 30,
        total: 24,
        epMinute: 80,
        epDuration: 45,
      }),
    ).toMatchObject({ value: 24, epMinute: 45 });
    expect(normalizeItem({ ...media, value: 30, total: 0 })).toMatchObject({
      value: 30,
    });
  });

  it("has no episode position in a film", () => {
    expect(
      normalizeItem({ ...media, type: "Film", epMinute: 5, epDuration: 45 }),
    ).toMatchObject({ epMinute: 0, epDuration: 0 });
  });

  it("archives and restores the previous status", () => {
    const archived = changeStatus({ ...media, status: "dropped" }, "archived");
    expect(archived).toMatchObject({
      status: "archived",
      prevStatus: "dropped",
    });

    const restored = restoreItem(archived);
    expect(restored).toMatchObject({ status: "dropped" });
    expect(restored.prevStatus).toBeUndefined();
  });

  it("keeps the previous status when an archived item is archived again", () => {
    const archived = changeStatus({ ...media, status: "dropped" }, "archived");

    expect(restoreItem(changeStatus(archived, "archived")).status).toBe(
      "dropped",
    );
  });

  it("restores to a default when there is no previous status", () => {
    expect(restoreItem({ ...media, status: "archived" }).status).toBe(
      "backlog",
    );
    expect(restoreItem({ ...game, status: "archived" }).status).toBe(
      "installed",
    );
  });

  it("clears the launcher of an archived game", () => {
    expect(
      normalizeItem(
        changeStatus({ ...game, launcher: "C:\\game.exe" }, "archived"),
      ),
    ).toMatchObject({ launcher: "" });
  });
});
