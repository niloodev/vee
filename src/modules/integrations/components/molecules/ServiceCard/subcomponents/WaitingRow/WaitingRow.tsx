import { Button, Spinner } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "../../ServiceCard.messages";
import type { WaitingRowProps } from "./WaitingRow.types";

/** While the person confirms outside of Vee, or Vee looks for the service. */
export function WaitingRow({
  label,
  openAgainLabel,
  onOpenAgain,
  onCancel,
}: WaitingRowProps) {
  const t = useText();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Spinner label={null} size="sm" />
      <p className="min-w-0 flex-1 text-[12px]">{t(label)}</p>
      {onOpenAgain && (
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="externalLink" size={14} />}
          onClick={onOpenAgain}
        >
          {t(openAgainLabel)}
        </Button>
      )}
      <Button variant="ghost" size="sm" onClick={onCancel}>
        {t(messages.cancel)}
      </Button>
    </div>
  );
}
