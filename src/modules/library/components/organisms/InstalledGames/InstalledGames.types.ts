import type { IInstalledGame } from "@/core/models/installed";
import type { Message } from "@/shared/i18n";

export interface InstalledGamesProps {
  onPick: (game: IInstalledGame) => void;
  onClose: () => void;
}

export type InstalledList =
  | { status: "loading" }
  | { status: "error"; error: Message }
  | { status: "ready"; games: IInstalledGame[] };
