import type { CoverKind } from "@/core/models/covers";

export interface CoverSearchProps {
  kind: CoverKind;
  title: string;
  onPick: (cover: string) => void;
  onClose: () => void;
}
