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

import { KeyDialog } from "@/modules/integrations/components/molecules/KeyDialog";
import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { serviceCardId } from "./ServiceCard.constants";
import { useServiceCard } from "./ServiceCard.hook";
import { messages } from "./ServiceCard.messages";
import type { ServiceCardProps } from "./ServiceCard.types";
import { ConnectRow, FullAccess, SyncPanel, WaitingRow } from "./subcomponents";

/** One service, from the first connection to the everyday sync. */
export function ServiceCard(props: ServiceCardProps) {
  const t = useText();
  const { connector, state, onAutoSync, onCancel, onChoose, onStop, onSync } =
    props;
  const { integration, error } = state;
  const {
    cardRef,
    stage,
    dot,
    identity,
    news,
    isReading,
    importing,
    accounts,
    isOutside,
    accountId,
    setAccountId,
    connect,
    reconnect,
    connectAll,
    canConnectAll,
    openAgain,
    isAskingToDisconnect,
    askToDisconnect,
    cancelDisconnect,
    disconnect,
    disconnectQuestion,
    keyGuide,
    askForKey,
    lostKey,
    closeKey,
    connectWithKey,
  } = useServiceCard(props);
  const announced = stage === "connecting" ? connector.waitingLabel : news;

  return (
    <div
      ref={cardRef}
      id={serviceCardId(connector.id)}
      role="group"
      aria-label={connector.name}
      tabIndex={-1}
      className="rounded-md"
    >
      <Card
        title={connector.name}
        titleLevel={3}
        icon={<Icon name={connector.icon} size={18} />}
        description={t(connector.about)}
        action={<StatusDot tone={dot}>{t(identity)}</StatusDot>}
        footer={
          integration && stage !== "connecting" && stage !== "ready" ? (
            <div className="flex w-full justify-end">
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
            <ConnectRow
              label={connector.connectLabel}
              accounts={accounts}
              accountId={accountId}
              onAccount={setAccountId}
              isOutside={isOutside}
              onConnect={connect}
            />
          )}

          {stage === "connecting" && (
            <WaitingRow
              label={connector.waitingLabel}
              openAgainLabel={connector.openAgainLabel ?? messages.openAgain}
              onOpenAgain={openAgain}
              onCancel={onCancel}
            />
          )}

          {stage === "expired" && (
            <Alert
              tone="warning"
              title={t(messages.expired(connector.name))}
              action={
                <div className="flex flex-wrap gap-2">
                  {lostKey && (
                    <Button variant="primary" size="sm" onClick={askForKey}>
                      {t(messages.changeKey)}
                    </Button>
                  )}
                  <Button
                    variant={lostKey ? "ghost" : "primary"}
                    size="sm"
                    onClick={reconnect}
                  >
                    {t(
                      lostKey && connector.full
                        ? connector.full.label
                        : messages.reconnect,
                    )}
                  </Button>
                </div>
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
                value={importing.done || undefined}
                max={Math.max(1, importing.total)}
                valueText={t(
                  messages.progress(importing.done, importing.total),
                )}
              />
              <div className="flex items-center gap-3">
                <p className="min-w-0 flex-1 text-[12px] text-text-dim">
                  {t(messages.keepUsing)} {t(messages.stopHint)}
                </p>
                <Button variant="ghost" size="sm" onClick={onStop}>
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
              onDisconnect={askToDisconnect}
            />
          )}

          {canConnectAll && connector.full && (
            <FullAccess
              label={connector.full.label}
              about={connector.full.about}
              onConnect={connectAll}
              onUseKey={askForKey}
            />
          )}
        </div>
      </Card>

      {keyGuide && (
        <KeyDialog
          guide={keyGuide}
          onDone={connectWithKey}
          onClose={closeKey}
        />
      )}

      <AlertDialog
        open={isAskingToDisconnect}
        title={t(messages.disconnectDialog(connector.name))}
        cancelLabel={t(frogMessages.cancel)}
        confirmLabel={t(messages.disconnect)}
        onConfirm={disconnect}
        onOpenChange={whenClosed(cancelDisconnect)}
        finalFocus={() => cardRef.current}
      >
        {t(disconnectQuestion)}
      </AlertDialog>
    </div>
  );
}
