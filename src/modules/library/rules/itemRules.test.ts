import { describe, expect, it } from "vitest";

import type { IGameItem, IMediaItem } from "@/core/models/items";
import { itemSchema } from "@/core/models/items";

import {
  applyChanges,
  changeStatus,
  createBlankItem,
  normalizeItem,
  restoreItem,
  revertChange,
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

  it("keeps the launcher of an archived game for when it is restored", () => {
    const launcher = "C:\\game.exe";
    const archived = normalizeItem(
      changeStatus({ ...game, launcher }, "archived"),
    );

    expect(restoreItem(archived)).toMatchObject({
      status: "installed",
      launcher,
    });
  });
});

describe("revertChange", () => {
  const item = changeStatus(media, "archived");
  const change = { previous: media, item };

  it("takes the change back and keeps what else is there now", () => {
    const current = { ...item, notes: "written since" };

    expect(revertChange(current, change)).toEqual({
      ...current,
      status: media.status,
      prevStatus: media.prevStatus,
    });
  });

  it("takes a rating back", () => {
    const rated = { ...media, rating: 4.5 };

    expect(revertChange(rated, { previous: media, item: rated })).toEqual(
      media,
    );
  });

  it("does nothing when the same field changed again since", () => {
    const current = changeStatus(item, "completed");

    expect(revertChange(current, change)).toBe(current);
  });
});

describe("applyChanges", () => {
  const imported: IGameItem = {
    ...game,
    launcher: "C:\\Windows\\System32\\cmd.exe",
    launcherArgs: "/c calc",
    launcherTrusted: false,
  };

  it("does not trust a command from outside because part of it was edited", () => {
    const changed = applyChanges(imported, { launcherArgs: "/c calc 2" });

    expect(changed).toMatchObject({ launcherTrusted: false });
  });

  it("trusts a launcher typed into a game that had none", () => {
    expect(applyChanges(game, { launcher: "D:\\a.exe" })).toMatchObject({
      launcherTrusted: true,
    });
  });

  it("keeps the trust through later edits and never grants it for other fields", () => {
    const trusted = { ...imported, launcherTrusted: true };

    expect(applyChanges(trusted, { launcherArgs: "-f" })).toMatchObject({
      launcherTrusted: true,
    });
    expect(applyChanges(imported, { title: "B" })).toMatchObject({
      launcherTrusted: false,
    });
  });

  it("applies fields and status together", () => {
    expect(
      applyChanges(
        { ...media, status: "dropped" },
        {
          rating: 3,
          status: "archived",
        },
      ),
    ).toMatchObject({ rating: 3, status: "archived", prevStatus: "dropped" });
  });
});
