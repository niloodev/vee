"use client";

import { toast } from "@niloodev/frog-ui";
import { useMemo } from "react";

import type { IItem, IMediaItem } from "@/core/models/items";
import {
  applyChanges,
  changeStatus,
  finishFilm,
  restoreItem,
  revertChange,
  stepEpisodes,
  stepMinutes,
} from "@/modules/library/rules";
import type { ItemChange } from "@/modules/library/rules";
import {
  changeItem,
  deleteLibraryItem,
  forgetGame,
  trackProgress,
} from "@/modules/library/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

/** Everything that changes a stored item outside the editor. Each action gives the item before and after, or null when it failed. `onError` gets the reason, or null when a new try starts. Keep `onError` the same between renders. */
export function useItemActions(onError: (error: Message | null) => void) {
  const t = useText();
  const store = useAppStore();
  const { upsertItem, removeItem, setMonthMinutes } = useApp();

  return useMemo(() => {
    const report = (
      result: (ItemChange & { ok: true }) | { ok: false; error: Message },
    ): ItemChange | null => {
      if (result.ok) return result;
      onError(result.error);
      return null;
    };

    const save = async (id: number, change: (current: IItem) => IItem) => {
      onError(null);
      return report(await changeItem({ id, change, upsertItem }));
    };

    const track = async (
      id: number,
      step: (current: IMediaItem) => IMediaItem,
    ) => {
      onError(null);
      return report(
        await trackProgress({ id, step, upsertItem, setMonthMinutes }),
      );
    };

    /** The item is already gone from the screen, so what went wrong shows up as a notice. */
    const removeShortcuts = async (item: IItem | undefined) => {
      if (item?.domain !== "games") return;
      const forgotten = await forgetGame(item);
      if (!forgotten.ok) toast({ title: t(forgotten.error), tone: "danger" });
    };

    return {
      patch: (id: number, change: Partial<IItem>) =>
        save(id, (current) => applyChanges(current, change)),
      rate: (id: number, rating: number) =>
        save(id, (current) => applyChanges(current, { rating })),
      stepEpisodes: (id: number, episodes: number) =>
        track(id, (current) => stepEpisodes(current, episodes)),
      stepMinutes: (id: number, minutes: number) =>
        track(id, (current) => stepMinutes(current, minutes)),
      finish: (id: number) => track(id, finishFilm),
      changeStatus: (id: number, status: string) =>
        save(id, (current) => changeStatus(current, status)),
      revert: (id: number, change: ItemChange) =>
        change.item.domain === "media"
          ? track(id, (current) => revertChange(current, change))
          : save(id, (current) => revertChange(current, change)),
      archive: (id: number) =>
        save(id, (current) => changeStatus(current, "archived")),
      restore: (id: number) =>
        save(id, (current) =>
          current.status === "archived" ? restoreItem(current) : current,
        ),
      remove: async (id: number) => {
        onError(null);
        const item = store
          .getState()
          .items.data.find((current) => current.id === id);
        const result = await deleteLibraryItem({ id, removeItem });
        if (result.ok) void removeShortcuts(item);
        else onError(result.error);
        return result.ok;
      },
    };
  }, [onError, removeItem, setMonthMinutes, store, t, upsertItem]);
}
