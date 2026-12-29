"use client";

import { useEffect, useRef, useState } from "react";

import { useItemActions } from "@/modules/library/hooks";
import { itemMenu } from "@/modules/library/menu";
import { useApp } from "@/modules/shell/store/appSlice";
import { useOpenState } from "@/shared/hooks";
import { useText } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

import type { ItemDetailPageProps } from "./ItemDetailPage.types";
import { messages } from "./ItemDetailPage.messages";
import { titleSizeOf } from "./ItemDetailPage.utils";

const LAYERS = "[role=dialog], [role=menu], dialog[open]";

export function useItemDetailPage({
  config,
  item,
  onLaunch,
  onShortcuts,
}: ItemDetailPageProps) {
  const t = useText();
  const { outsideLinks, openItem, openEditor } = useApp();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState<Message | null>(null);
  const deletion = useOpenState();
  const actions = useItemActions(setError);

  useEffect(() => titleRef.current?.focus(), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const typing =
        event.target instanceof HTMLElement &&
        event.target.matches("input, textarea");
      if (!typing && document.querySelector(LAYERS) === null) openItem(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openItem]);

  const onStored =
    <Values extends unknown[]>(
      act: (id: number, ...values: Values) => Promise<unknown>,
    ) =>
    async (...values: Values) => {
      if (item.id !== undefined) await act(item.id, ...values);
    };

  const back = () => openItem(null);
  const link = outsideLinks[item.uid ?? ""];
  const outside = link && {
    label: t(link.label),
    onSelect: () => void link.open().then(setError),
  };
  const edit = () => openEditor(item.id ?? null);
  const stepEpisodes = onStored(actions.stepEpisodes);
  const finish = onStored(actions.finish);
  const changeStatus = onStored(actions.changeStatus);
  const archive = onStored(actions.archive);
  const restore = onStored(actions.restore);

  return {
    titleRef,
    titleSize: titleSizeOf(item.title),
    error,
    back,
    outside,
    edit,
    patch: onStored(actions.patch),
    trackEpisodes: stepEpisodes,
    trackMinutes: onStored(actions.stepMinutes),
    finish,
    changeStatus,
    toggleArchive: item.status === "archived" ? restore : archive,
    isDeleting: deletion.isOpen,
    askToDelete: deletion.open,
    cancelDelete: deletion.close,
    confirmDelete: onStored(async (id) => {
      if (await actions.remove(id)) openItem(null);
    }),
    menu: itemMenu(item, t, {
      back: { label: t(messages.backTo(config.label)), onSelect: back },
      launch: () => onLaunch(item),
      openShortcuts: () => onShortcuts(item),
      outside,
      edit,
      rate: onStored(actions.rate),
      stepEpisodes,
      finish,
      changeStatus,
      archive,
      restore,
      askToDelete: deletion.open,
    }),
  };
}
