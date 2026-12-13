import type { CardModel } from "@/shared/types";

export interface ItemGridProps {
  cards: CardModel[];
  onOpen: (id: number) => void;
  /** Place of the card titles in the page outline. */
  titleLevel?: 2 | 3;
}
