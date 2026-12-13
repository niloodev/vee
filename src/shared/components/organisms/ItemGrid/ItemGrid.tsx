import { Grid } from "@niloodev/frog-ui";

import { ItemCard } from "@/shared/components/molecules";

import type { ItemGridProps } from "./ItemGrid.types";

export function ItemGrid({ cards, onOpen }: ItemGridProps) {
  return (
    <Grid min="11rem" gap={4}>
      {cards.map((card) => (
        <ItemCard key={card.id} model={card} onOpen={() => onOpen(card.id)} />
      ))}
    </Grid>
  );
}
