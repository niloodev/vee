import type { CardModel } from "@/shared/types";

export interface ItemCardProps {
  model: CardModel;
  onOpen: () => void;
}
