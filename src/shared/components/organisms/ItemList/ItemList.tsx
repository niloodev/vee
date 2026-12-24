import { DataTable } from "@niloodev/frog-ui";

import { useItemList } from "./ItemList.hook";
import type { ItemListProps } from "./ItemList.types";

export function ItemList({ cards, onOpen, menuOf }: ItemListProps) {
  const { columns, caption } = useItemList({ menuOf });

  return (
    <DataTable
      caption={caption}
      hideCaption
      columns={columns}
      rows={cards}
      rowId={(card) => String(card.id)}
      sorted
      onRowOpen={(card) => onOpen(card.id)}
      rowColor={(card) => card.color}
    />
  );
}
