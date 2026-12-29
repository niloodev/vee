import type { MenuEntry } from "@niloodev/frog-ui";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { IGameItem, IItem, IMediaItem } from "@/core/models/items";
import { createBlankItem } from "@/modules/library/rules";
import type { Message } from "@/shared/i18n";

import { itemMenu } from "./itemMenu";
import type { ItemMenuActions } from "./itemMenu.types";

const actions = {
  open: vi.fn(),
  launch: vi.fn(),
  openShortcuts: vi.fn(),
  edit: vi.fn(),
  rate: vi.fn(),
  stepEpisodes: vi.fn(),
  finish: vi.fn(),
  changeStatus: vi.fn(),
  archive: vi.fn(),
  restore: vi.fn(),
  askToDelete: vi.fn(),
} satisfies ItemMenuActions;

const t = ({ en }: Message) => en;
const menu = (item: IItem, extra: Partial<ItemMenuActions> = {}) =>
  itemMenu(item, t, { ...actions, ...extra }).items;
const labels = (entries: readonly MenuEntry[]) =>
  entries.map((entry) => ("label" in entry ? entry.label : "-"));
const choose = (entries: readonly MenuEntry[], label: string) => {
  const entry = entries.find((one) => "label" in one && one.label === label);
  if (entry && "onSelect" in entry) entry.onSelect?.();
};

const series = {
  ...createBlankItem("media"),
  title: "Alpha",
  status: "watching",
  value: 3,
  total: 10,
} as IMediaItem;
const game = {
  ...createBlankItem("games"),
  uid: "delta",
  title: "Delta",
  launcher: "C:\\delta.exe",
} as IGameItem;

beforeEach(() => vi.clearAllMocks());

describe("itemMenu", () => {
  it("offers everything for a series being watched", () => {
    expect(labels(menu(series))).toEqual([
      "Open",
      "Edit",
      "Your rating",
      "-",
      "Finish episode 4",
      "Back one episode",
      "-",
      "Status",
      "Watching",
      "Backlog",
      "Completed",
      "Dropped",
      "-",
      "Archive",
      "Delete",
    ]);
  });

  it("opens the title in the service it came from, and only then", () => {
    const outside = { label: "Open in Stremio", onSelect: vi.fn() };
    choose(menu(series, { outside }), "Open in Stremio");

    expect(outside.onSelect).toHaveBeenCalled();
    expect(labels(menu(series))).not.toContain("Open in Stremio");
  });

  it("offers the shortcuts of Windows only for a game with a launcher", () => {
    choose(menu(game), "Windows shortcuts");
    expect(actions.openShortcuts).toHaveBeenCalled();

    expect(labels(menu({ ...game, launcher: "" }))).not.toContain(
      "Windows shortcuts",
    );
    expect(labels(menu(series))).not.toContain("Windows shortcuts");
  });

  it("leaves out the steps that lead nowhere", () => {
    expect(labels(menu({ ...series, value: 0 }))).not.toContain(
      "Back one episode",
    );
    const done = labels(menu({ ...series, value: 10, status: "completed" }));
    expect(done.join()).not.toContain("Finish");
    expect(done).toContain("Back one episode");
  });

  it("goes back to the start of the episode before going to the one before", () => {
    choose(
      menu({ ...series, epMinute: 12 }),
      "Back to the start of the episode",
    );
    expect(actions.stepEpisodes).toHaveBeenCalledWith(0);

    choose(menu(series), "Back one episode");
    expect(actions.stepEpisodes).toHaveBeenLastCalledWith(-1);
  });

  it("marks a film as watched only once", () => {
    const film: IMediaItem = { ...series, type: "Film", unit: "min" };
    expect(labels(menu(film))).toContain("Mark as watched");
    expect(labels(menu(film)).join()).not.toContain("Back one");
    expect(
      labels(menu({ ...film, value: 10, status: "completed" })),
    ).not.toContain("Mark as watched");
  });

  it("marks the current status and skips choosing it again", () => {
    const entries = menu(series);
    expect(entries).toContainEqual(
      expect.objectContaining({ label: "Watching", checked: true }),
    );

    choose(entries, "Watching");
    expect(actions.changeStatus).not.toHaveBeenCalled();
    choose(entries, "Dropped");
    expect(actions.changeStatus).toHaveBeenCalledWith("dropped");
  });

  it("gives half stars in a menu of its own, and skips the current rating", () => {
    const entry = menu({ ...series, rating: 3.5 }).find(
      (one) => "label" in one && one.label === "Your rating",
    );
    const ratings = entry && "items" in entry ? entry.items : [];

    expect(labels(ratings)).toHaveLength(12);
    expect(ratings).toContainEqual(
      expect.objectContaining({ label: "3.5 of 5", checked: true }),
    );
    choose(ratings, "3.5 of 5");
    expect(actions.rate).not.toHaveBeenCalled();
    choose(ratings, "4.5 of 5");
    expect(actions.rate).toHaveBeenCalledWith(4.5);
    choose(ratings, "No rating");
    expect(actions.rate).toHaveBeenLastCalledWith(0);
  });

  it("offers to launch only a game that opens from the app", () => {
    expect(labels(menu(game))).toEqual([
      "Launch",
      "Open",
      "Edit",
      "Windows shortcuts",
      "Your rating",
      "-",
      "Archive",
      "Delete",
    ]);
    expect(labels(menu({ ...game, launcher: "" }))).not.toContain("Launch");
  });

  it("rates, restores or deletes what is archived, and nothing about its progress", () => {
    expect(labels(menu({ ...series, status: "archived" }))).toEqual([
      "Open",
      "Edit",
      "Your rating",
      "-",
      "Restore",
      "Delete",
    ]);
  });

  it("goes back instead of opening on the page of the item", () => {
    const onSelect = vi.fn();
    const entries = menu(series, {
      open: undefined,
      back: { label: "Media", onSelect },
    });

    expect(labels(entries).slice(0, 2)).toEqual(["Media", "Edit"]);
    choose(entries, "Media");
    expect(onSelect).toHaveBeenCalled();
  });
});
