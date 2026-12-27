import { Button } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "../../ServiceCard.messages";
import type { FullAccessProps } from "./FullAccess.types";

/** What more there is in a service that already works with this computer alone. */
export function FullAccess({
  label,
  about,
  onConnect,
  onUseKey,
}: FullAccessProps) {
  const t = useText();

  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-border-default pt-4">
      <p className="min-w-0 flex-1 text-[12px] leading-relaxed text-text-dim">
        {t(about)}
      </p>
      {onUseKey && (
        <Button variant="ghost" size="sm" onClick={onUseKey}>
          {t(messages.useKey)}
        </Button>
      )}
      <Button
        variant="secondary"
        size="sm"
        icon={<Icon name="externalLink" size={14} />}
        onClick={onConnect}
      >
        {t(label)}
      </Button>
    </div>
  );
}
