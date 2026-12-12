import type { CardModel } from "@/shared/types";

export interface ItemGridProps {
  cards: CardModel[];
  onOpen: (id: number) => void;
}
