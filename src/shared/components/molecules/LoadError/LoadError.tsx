import { Button, Card, EmptyState } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./LoadError.messages";
import type { LoadErrorProps } from "./LoadError.types";

export function LoadError({ message, hint, onRetry, action }: LoadErrorProps) {
  const t = useText();

  return (
    <Card role="alert" className="relative z-[1] w-[500px] max-w-[90vw]">
      <EmptyState
        title={message}
        titleLevel={1}
        tone="danger"
        art={<Icon name="triangleAlert" size={32} />}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              variant="primary"
              icon={<Icon name="refresh" size={14} />}
              onClick={onRetry}
            >
              {t(messages.retry)}
            </Button>
            {action}
          </div>
        }
      >
        {hint}
      </EmptyState>
    </Card>
  );
}
