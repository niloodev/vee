import { Rating, type RatingProps } from "@niloodev/frog-ui";

import { say } from "./language";

export const Score = (
  props: Pick<RatingProps, "defaultValue" | "onValueChange" | "value">,
) => (
  <Rating
    label={say("Your rating", "Sua nota")}
    showLabel
    clearable
    emptyLabel={say("No rating", "Sem nota")}
    scoreLabel={(score, max) => `${score} ${say("of", "de")} ${max}`}
    {...props}
  />
);
