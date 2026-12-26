"use client";

import {
  Alert,
  AlertDialog,
  Button,
  Card,
  ProgressBar,
  StatusDot,
  VisuallyHidden,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { useServiceCard } from "./ServiceCard.hook";
import { messages } from "./ServiceCard.messages";
import type { ServiceCardProps } from "./ServiceCard.types";
import { SyncPanel, WaitingRow } from "./subcomponents";

/** One service, from the first connection to the everyday sync. */
export function ServiceCard(props: ServiceCardProps) {
  const t = useText();
  const { connector, state, onAutoSync, onChoose, onSync } = props;
  const { integration, error } = state;
  const {
    cardRef,
    stage,
    dot,
    identity,
    news,
    isReading,
    importing,
    connect,
    cancel,
    stop,
    openAgain,
    isAskingToDisconnect,
    askToDisconnect,
    cancelDisconnect,
    disconnect,
  } = useServiceCard(props);
  const announced = stage === "connecting" ? connector.waitingLabel : news;

  return (
    <div
      ref={cardRef}
      role="group"
      aria-label={connector.name}
      tabIndex={-1}
      className="outline-none"
    >
      <Card
        title={connector.name}
        titleLevel={3}
        icon={<Icon name={connector.icon} size={18} />}
        description={t(connector.about)}
        action={<StatusDot tone={dot}>{t(identity)}</StatusDot>}
        footer={
          integration && stage !== "connecting" ? (
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" onClick={askToDisconnect}>
                {t(messages.disconnect)}
              </Button>
            </div>
          ) : undefined
        }
      >
        <VisuallyHidden role="status">
          {announced ? t(announced) : null}
        </VisuallyHidden>
        <div className="flex flex-col gap-4">
          {error && <Alert tone="danger">{t(error)}</Alert>}

          {stage === "disconnected" && (
            <Button
              variant="primary"
              className="self-start"
              icon={<Icon name="externalLink" size={15} />}
              onClick={connect}
            >
              {t(connector.connectLabel)}
            </Button>
          )}

          {stage === "connecting" && (
            <WaitingRow
              label={connector.waitingLabel}
              onOpenAgain={openAgain}
              onCancel={cancel}
            />
          )}

          {stage === "expired" && (
            <Alert
              tone="warning"
              title={t(messages.expired(connector.name))}
              action={
                <Button variant="primary" size="sm" onClick={connect}>
                  {t(messages.reconnect)}
                </Button>
              }
            >
              {t(messages.expiredHint)}
            </Alert>
          )}

          {stage === "choosing" && (
            <Alert
              tone="info"
              title={t(messages.chooseTitle)}
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onChoose}
                  loading={isReading}
                >
                  {t(messages.choose)}
                </Button>
              }
            >
              {t(messages.chooseHint)}
            </Alert>
          )}

          {importing && (
            <div className="flex flex-col gap-2">
              <ProgressBar
                label={t(messages.importing)}
                value={importing.done}
                max={Math.max(1, importing.total)}
                valueText={t(
                  messages.progress(importing.done, importing.total),
                )}
              />
              <div className="flex items-center gap-3">
                <p className="min-w-0 flex-1 text-[12px] text-text-dim">
                  {t(messages.keepUsing)} {t(messages.stopHint)}
                </p>
                <Button variant="ghost" size="sm" onClick={stop}>
                  {t(messages.stop)}
                </Button>
              </div>
            </div>
          )}

          {stage === "ready" && integration && (
            <SyncPanel
              integration={integration}
              activity={state.activity}
              onAutoSync={onAutoSync}
              onChoose={onChoose}
              onSync={onSync}
            />
          )}
        </div>
      </Card>

      <AlertDialog
        open={isAskingToDisconnect}
        title={t(messages.disconnectDialog(connector.name))}
        cancelLabel={t(frogMessages.cancel)}
        confirmLabel={t(messages.disconnect)}
        onConfirm={disconnect}
        onOpenChange={whenClosed(cancelDisconnect)}
        finalFocus={() => cardRef.current}
      >
        {t(messages.disconnectQuestion)}
      </AlertDialog>
    </div>
  );
}
