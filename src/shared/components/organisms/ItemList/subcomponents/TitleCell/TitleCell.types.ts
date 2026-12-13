import type { CardModel } from "@/shared/types";

export interface TitleCellProps {
  card: CardModel;
  onOpen: (id: number) => void;
}
