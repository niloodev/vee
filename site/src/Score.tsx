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
    clearLabel={say("Clear rating", "Limpar nota")}
    clearHint={say(
      "Pick it again or press Delete to clear",
      "Escolha de novo ou aperte Delete para limpar",
    )}
    scoreLabel={(score, max) => `${score} ${say("of", "de")} ${max}`}
    {...props}
  />
);
