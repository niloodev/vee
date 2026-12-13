import { Alert, Button } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./LoadError.messages";
import type { LoadErrorProps } from "./LoadError.types";

export function LoadError({ message, hint, onRetry }: LoadErrorProps) {
  const t = useText();

  return (
    <div className="relative z-[1] flex w-[500px] max-w-[90vw] flex-col gap-5 rounded-lg border border-border-default bg-surface-card p-7">
      <Alert tone="danger">{message}</Alert>
      <p className="text-[13px] leading-relaxed text-text-body">{hint}</p>
      <Button
        variant="primary"
        icon={<Icon name="refresh" size={14} />}
        onClick={onRetry}
      >
        {t(messages.retry)}
      </Button>
    </div>
  );
}
