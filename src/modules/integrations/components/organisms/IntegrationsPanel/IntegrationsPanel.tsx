"use client";

import { Alert } from "@niloodev/frog-ui";

import { integrationErrors } from "@/core/controllers/integrations";
import { ServiceCard } from "@/modules/integrations/components/molecules";
import { ImportPreview } from "@/modules/integrations/components/organisms/ImportPreview";
import { CONNECTORS } from "@/modules/integrations/connectors";
import { useIntegrations } from "@/modules/integrations/hooks";
import { useText } from "@/shared/i18n";

import { messages } from "./IntegrationsPanel.messages";

/** Every service Vee reads from, and what comes in from each. */
export function IntegrationsPanel() {
  const t = useText();
  const {
    status,
    services,
    preview,
    connect,
    cancel,
    disconnect,
    setAutoSync,
    openPreview,
    closePreview,
    importTitles,
    sync,
  } = useIntegrations();

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[12px] leading-relaxed text-text-dim">
        {t(messages.about)}
      </p>

      {status === "error" ? (
        <Alert tone="danger">{t(integrationErrors.notLoaded)}</Alert>
      ) : (
        CONNECTORS.map((connector) => (
          <ServiceCard
            key={connector.id}
            connector={connector}
            state={services[connector.id]}
            onConnect={() => void connect(connector.id)}
            onCancel={() => cancel(connector.id)}
            onDisconnect={() => void disconnect(connector.id)}
            onAutoSync={(isOn) => void setAutoSync(connector.id, isOn)}
            onChoose={() => void openPreview(connector.id)}
            onSync={() => void sync(connector.id)}
          />
        ))
      )}

      {preview && (
        <ImportPreview
          preview={preview}
          onImport={(chosen) => void importTitles(chosen)}
          onClose={closePreview}
        />
      )}
    </div>
  );
}
