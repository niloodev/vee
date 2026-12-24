import { Grid } from "@niloodev/frog-ui";

import { ItemCard } from "@/shared/components/molecules";

import type { ItemGridProps } from "./ItemGrid.types";

export function ItemGrid({ cards, onOpen, menuOf, titleLevel }: ItemGridProps) {
  return (
    <Grid min="11rem" columns={6} gap={4}>
      {cards.map((card) => (
        <ItemCard
          key={card.id}
          model={card}
          titleLevel={titleLevel}
          onOpen={() => onOpen(card.id)}
          menu={() => menuOf(card.id)}
        />
      ))}
    </Grid>
  );
}
