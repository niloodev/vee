"use client";

import { LibraryPage } from "@/modules/library/components/pages";
import { gamesLibrary } from "@/modules/games/games.library";
import type { ModulePageProps } from "@/shared/types";

export function GamesPage({ activeTabId }: ModulePageProps) {
  return <LibraryPage config={gamesLibrary} activeTabId={activeTabId} />;
}
