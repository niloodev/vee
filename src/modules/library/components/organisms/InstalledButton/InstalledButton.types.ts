import type { IInstalledGame } from "@/core/models/installed";

export interface InstalledButtonProps {
  onPick: (game: IInstalledGame) => void;
}
