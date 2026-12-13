"use client";

import { useEffect, useState } from "react";
import type { MouseEvent } from "react";

import type { IInstalledGame } from "@/core/models/installed";
import { findInstalledGames } from "@/modules/library/services";
import { useReturnFocus } from "@/shared/hooks";

import { messages } from "./InstalledGames.messages";
import type {
  InstalledGamesProps,
  InstalledList,
} from "./InstalledGames.types";

const SOURCES = ["steam", "shortcut"] as const;

const statusOf = (list: InstalledList, count: number) => {
  if (list.status === "error") return null;
  return list.status === "loading" ? messages.loading : messages.count(count);
};

export function useInstalledGames({ onPick, onClose }: InstalledGamesProps) {
  useReturnFocus();
  const [list, setList] = useState<InstalledList>({ status: "loading" });
  const [query, setQuery] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    findInstalledGames().then((result) => {
      if (!active) return;
      setList(
        "error" in result
          ? { status: "error", error: result.error }
          : { status: "ready", games: result.payload },
      );
    });
    return () => {
      active = false;
    };
  }, [attempt]);

  const term = query.trim().toLowerCase();
  const games = list.status === "ready" ? list.games : [];
  const found = games.filter((game) => game.name.toLowerCase().includes(term));

  return {
    list,
    query,
    setQuery,
    isEmpty: list.status === "ready" && found.length === 0,
    status: statusOf(list, found.length),
    groups: SOURCES.map((source) => ({
      source,
      label: messages[source],
      games: found.filter((game) => game.source === source),
    })).filter((group) => group.games.length > 0),
    retry: (event: MouseEvent<HTMLElement>) => {
      event.currentTarget
        .closest("dialog, [role=dialog]")
        ?.querySelector<HTMLElement>("[data-autofocus]")
        ?.focus();
      setList({ status: "loading" });
      setAttempt((current) => current + 1);
    },
    pick: (game: IInstalledGame) => {
      onPick(game);
      onClose();
    },
  };
}
