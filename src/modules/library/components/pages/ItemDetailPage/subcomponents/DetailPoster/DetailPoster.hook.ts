"use client";

import { useRef } from "react";

import { menuIcon } from "@/modules/library/menu";
import { coverKindOf } from "@/modules/library/services";
import { useOpenState } from "@/shared/hooks";
import { useText } from "@/shared/i18n";
import type { MenuContent } from "@/shared/types";

import { messages } from "./DetailPoster.messages";
import type { DetailPosterProps } from "./DetailPoster.types";

export function useDetailPoster({ item, onPatch }: DetailPosterProps) {
  const t = useText();
  const uploadRef = useRef<HTMLButtonElement>(null);
  const picker = useOpenState();
  const search = useOpenState();
  const setCover = (cover: string) => onPatch({ cover });

  const menu: MenuContent = {
    label: t(messages.cover),
    items: [
      {
        label: t(item.cover ? messages.change : messages.upload),
        icon: menuIcon("image"),
        onSelect: picker.open,
      },
      {
        label: t(messages.search),
        icon: menuIcon("search"),
        onSelect: search.open,
      },
      ...(item.cover
        ? [
            {
              label: t(messages.remove),
              icon: menuIcon("trash"),
              onSelect: () => {
                uploadRef.current?.focus();
                setCover("");
              },
            },
          ]
        : []),
    ],
  };

  return {
    menu,
    menuOf: (target: Element) => ({
      ...menu,
      opener: target.closest("button") ?? uploadRef.current,
    }),
    uploadRef,
    kind: coverKindOf(item),
    isPicking: picker.isOpen,
    openPicker: picker.open,
    closePicker: picker.close,
    isSearching: search.isOpen,
    closeSearch: search.close,
    setCover,
  };
}
