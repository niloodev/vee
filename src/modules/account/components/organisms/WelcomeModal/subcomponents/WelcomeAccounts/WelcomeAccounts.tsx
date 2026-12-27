import { Heading } from "@niloodev/frog-ui";

import { IntegrationsPanel } from "@/modules/integrations/components/organisms";
import { useText } from "@/shared/i18n";

import { messages } from "./WelcomeAccounts.messages";

export function WelcomeAccounts() {
  const t = useText();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Heading level={1} size="sm">
          {t(messages.title)}
        </Heading>
        <p className="text-[12px] leading-relaxed text-text-dim">
          {t(messages.later)}
        </p>
      </div>
      <div className="-mx-2 -my-1 max-h-[calc(100vh-19.1rem)] overflow-y-auto px-2 py-1">
        <IntegrationsPanel />
      </div>
    </div>
  );
}
