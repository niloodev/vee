import { MoreButton } from "@/shared/components/molecules";

import type { ActionsCellProps } from "../../ItemList.types";

/** Keeps the presses on the menu from reaching the row, which would open the item. */
export function ActionsCell({ card, menuOf }: ActionsCellProps) {
  return (
    <span
      className="flex justify-end text-start"
      onClick={(event) => event.stopPropagation()}
    >
      <MoreButton title={card.title} menu={() => menuOf(card.id)} />
    </span>
  );
}
