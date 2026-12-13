import { Badge } from "@niloodev/frog-ui";

import { useText } from "@/shared/i18n";

import { STATUS_LABELS, STATUS_TONES } from "./StatusBadge.constants";
import type { StatusBadgeProps } from "./StatusBadge.types";

/** The status of an item, as a word and a tone. */
export function StatusBadge({ status }: StatusBadgeProps) {
  const t = useText();
  return (
    <Badge tone={STATUS_TONES[status]} dot>
      {t(STATUS_LABELS[status])}
    </Badge>
  );
}
