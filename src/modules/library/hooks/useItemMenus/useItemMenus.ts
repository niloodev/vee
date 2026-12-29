"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { IItem } from "@/core/models/items";
import { useItemActions } from "@/modules/library/hooks/useItemActions";
import { itemMenu } from "@/modules/library/menu";
import type { ItemChange } from "@/modules/library/rules";
import { useApp } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";
import type { MenuOf } from "@/shared/types";
import {
  focusItem,
  focusPageTitle,
  isItemShown,
  itemsAround,
} from "@/shared/utils";

import { messages } from "./useItemMenus.messages";
import type { LeavingItem, UseItemMenusProps } from "./useItemMenus.types";
import {
  describeChange,
  nextFrame,
  shortTitle,
  showNotice,
} from "./useItemMenus.utils";

/** The menus of the items in the library. Errors show up as notices, and the focus moves to a neighbor when the item leaves the screen. */
export function useItemMenus({ onLaunch, onShortcuts }: UseItemMenusProps) {
  const t = useText();
  const { items, outsideLinks, openItem, openEditor } = useApp();
  const [deleting, setDeleting] = useState<IItem | null>(null);
  const leaving = useRef<LeavingItem | null>(null);

  const notifyError = useCallback(
    (error: Message | null) => {
      if (error) showNotice({ title: t(error), tone: "danger" });
    },
    [t],
  );
  const actions = useItemActions(notifyError);

  useEffect(() => {
    const place = leaving.current;
    leaving.current = null;
    if (!place || document.activeElement !== document.body) return;
    if (![place.id, ...place.around].some(focusItem)) focusPageTitle();
  }, [items.data]);

  const watchFocus = useCallback(
    async <Result>(id: number, change: () => Promise<Result>) => {
      leaving.current = { id, around: itemsAround(id) };
      const result = await change();
      if (!result) leaving.current = null;
      return result;
    },
    [],
  );

  const undo = useCallback(
    async (id: number, change: ItemChange) => {
      if (!(await actions.revert(id, change))) return;
      await nextFrame();
      focusItem(id);
    },
    [actions],
  );

  /** Makes a change and says what it did. One that takes the item off the screen can be undone. */
  const announce = useCallback(
    async (id: number, make: () => Promise<ItemChange | null>) => {
      const change = await watchFocus(id, make);
      if (!change) return;
      await nextFrame();
      showNotice({
        title: t(describeChange(change)),
        description: shortTitle(change.item.title),
        action: isItemShown(id)
          ? undefined
          : { label: t(messages.undo), onClick: () => void undo(id, change) },
      });
    },
    [t, undo, watchFocus],
  );

  const menuOf = useCallback<MenuOf>(
    (id) => {
      const item = items.data.find((current) => current.id === id);
      if (!item) return null;
      const outside = outsideLinks[item.uid ?? ""];
      return itemMenu(item, t, {
        open: () => openItem(id),
        launch: () => onLaunch(item),
        openShortcuts: () => onShortcuts(item),
        outside: outside && {
          label: t(outside.label),
          onSelect: () => void outside.open().then(notifyError),
        },
        edit: () => openEditor(id),
        rate: (rating) => void announce(id, () => actions.rate(id, rating)),
        stepEpisodes: (episodes) =>
          void announce(id, () => actions.stepEpisodes(id, episodes)),
        finish: () => void announce(id, () => actions.finish(id)),
        changeStatus: (status) =>
          void announce(id, () => actions.changeStatus(id, status)),
        archive: () => void announce(id, () => actions.archive(id)),
        restore: () => void announce(id, () => actions.restore(id)),
        askToDelete: () => setDeleting(item),
      });
    },
    [
      actions,
      announce,
      items.data,
      notifyError,
      onLaunch,
      onShortcuts,
      openEditor,
      openItem,
      outsideLinks,
      t,
    ],
  );

  return {
    menuOf,
    deleting,
    cancelDelete: () => setDeleting(null),
    confirmDelete: () => {
      const id = deleting?.id;
      setDeleting(null);
      if (id !== undefined) void watchFocus(id, () => actions.remove(id));
    },
  };
}
