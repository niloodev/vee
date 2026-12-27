"use client";

import { Alert, Button, Skeleton, VisuallyHidden } from "@niloodev/frog-ui";

import { useRef } from "react";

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
  const panelRef = useRef<HTMLDivElement>(null);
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
    stopImport,
    syncAll,
    retry,
  } = useIntegrations();

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      className="flex flex-col gap-4 outline-none"
    >
      <p className="text-[12px] leading-relaxed text-text-dim">
        {t(messages.about)}
      </p>

      {status === "loading" && (
        <div role="status" className="flex flex-col gap-4">
          <VisuallyHidden>{t(messages.loading)}</VisuallyHidden>
          {CONNECTORS.map(({ id }) => (
            <Skeleton key={id} shape="block" height="8rem" />
          ))}
        </div>
      )}

      {status === "error" && (
        <Alert
          tone="danger"
          action={
            <Button variant="secondary" size="sm" onClick={retry}>
              {t(messages.retry)}
            </Button>
          }
        >
          {t(integrationErrors.notLoaded)}
        </Alert>
      )}

      {status === "ready" &&
        CONNECTORS.map((connector) => (
          <ServiceCard
            key={connector.id}
            connector={connector}
            state={services[connector.id]}
            onConnect={(options) => void connect(connector.id, options)}
            onCancel={() => cancel(connector.id)}
            onDisconnect={() => void disconnect(connector.id)}
            onAutoSync={(isOn) => void setAutoSync(connector.id, isOn)}
            onChoose={() => void openPreview(connector.id)}
            onStop={() => stopImport(connector.id)}
            onSync={() => void syncAll([connector.id])}
          />
        ))}

      {preview && (
        <ImportPreview
          preview={preview}
          integration={services[preview.service].integration}
          onImport={(chosen) => void importTitles(chosen)}
          onClose={closePreview}
          finalFocus={() => panelRef.current}
        />
      )}
    </div>
  );
}
