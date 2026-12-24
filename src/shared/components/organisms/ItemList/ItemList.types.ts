import type { CardModel, MenuOf } from "@/shared/types";

export interface ItemListProps {
  cards: CardModel[];
  onOpen: (id: number) => void;
  /** Keep the same function between renders, or every row draws again. */
  menuOf: MenuOf;
}

export interface CellProps {
  card: CardModel;
}

export interface ActionsCellProps extends CellProps {
  menuOf: MenuOf;
}
