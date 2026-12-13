import type { CardModel } from "@/shared/types";

export interface ItemListProps {
  cards: CardModel[];
  onOpen: (id: number) => void;
}

export interface CellProps {
  card: CardModel;
}
