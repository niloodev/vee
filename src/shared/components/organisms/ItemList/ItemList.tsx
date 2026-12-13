import { DataTable } from "@niloodev/frog-ui";

import { useItemList } from "./ItemList.hook";
import type { ItemListProps } from "./ItemList.types";

export function ItemList({ cards, onOpen }: ItemListProps) {
  const { columns, caption, countLabel } = useItemList({ onOpen });

  return (
    <DataTable
      caption={caption}
      hideCaption
      columns={columns}
      rows={cards}
      rowId={(card) => String(card.id)}
      sorted
      labels={{ count: countLabel }}
    />
  );
}
