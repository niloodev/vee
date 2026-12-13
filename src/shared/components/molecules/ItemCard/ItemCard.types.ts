import type { CardModel } from "@/shared/types";

export interface ItemCardProps {
  titleLevel?: 2 | 3;
  model: CardModel;
  onOpen: () => void;
}
