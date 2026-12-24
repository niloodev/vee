import type { CardModel, MenuContent } from "@/shared/types";

export interface ItemCardProps {
  titleLevel?: 2 | 3;
  model: CardModel;
  onOpen: () => void;
  menu: () => MenuContent | null;
}
