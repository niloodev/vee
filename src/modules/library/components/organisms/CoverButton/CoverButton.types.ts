import type { CoverShape } from "@/core/models/covers";
import type { IItem } from "@/core/models/items";

export interface CoverButtonProps {
  item: IItem;
  shape?: CoverShape;
  onPick: (cover: string) => void;
}
