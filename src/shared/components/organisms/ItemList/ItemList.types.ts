import type { CardModel } from "@/shared/types";

export interface ItemListProps {
  cards: CardModel[];
  onOpen: (id: number) => void;
}
