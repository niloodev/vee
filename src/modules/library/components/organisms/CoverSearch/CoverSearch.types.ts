import type { CoverKind, CoverShape } from "@/core/models/covers";

export interface CoverSearchProps {
  kind: CoverKind;
  shape: CoverShape;
  title: string;
  onPick: (cover: string) => void;
  onClose: () => void;
}
