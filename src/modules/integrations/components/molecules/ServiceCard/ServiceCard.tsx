"use client";

import {
  Alert,
  AlertDialog,
  Button,
  Card,
  ProgressBar,
  Spinner,
  StatusDot,
  Switch,
} from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { useServiceCard } from "./ServiceCard.hook";
import { messages } from "./ServiceCard.messages";
import type { ServiceCardProps } from "./ServiceCard.types";

/** One service, from the first connection to the everyday sync. */
export function ServiceCard(props: ServiceCardProps) {
  const t = useText();
  const {
    connector,
    state,
    onConnect,
    onCancel,
    onAutoSync,
    onChoose,
    onSync,
  } = props;
  const { integration, error } = state;
  const {
    isConnecting,
    isBusy,
    importing,
    needsChoice,
    account,
    status,
    isAskingToDisconnect,
    askToDisconnect,
    cancelDisconnect,
    disconnect,
  } = useServiceCard(props);

  return (
    <Card
      title={connector.name}
      titleLevel={3}
      icon={<Icon name={connector.icon} size={18} />}
      description={t(connector.about)}
      action={
        <StatusDot
          tone={
            !integration
              ? "neutral"
              : integration.needsReconnect
                ? "warning"
                : "success"
          }
        >
          {t(integration ? account : messages.notConnected)}
        </StatusDot>
      }
    >
      <div className="flex flex-col gap-4">
        {error && <Alert tone="danger">{t(error)}</Alert>}

        {isConnecting ? (
          <div className="flex flex-wrap items-center gap-3">
            <Spinner label={null} size="sm" />
            <p role="status" className="min-w-0 flex-1 text-[12px]">
              {t(connector.waitingLabel)}
            </p>
            <Button
              variant="secondary"
              size="sm"
              icon={<Icon name="externalLink" size={14} />}
              onClick={() => void connector.openAgain()}
            >
              {t(messages.openAgain)}
            </Button>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              {t(messages.cancel)}
            </Button>
          </div>
        ) : (
          !integration && (
            <Button
              variant="primary"
              className="self-start"
              icon={<Icon name="externalLink" size={15} />}
              onClick={onConnect}
              disabled={isBusy}
            >
              {t(connector.connectLabel)}
            </Button>
          )
        )}

        {integration?.needsReconnect && !isConnecting && (
          <Alert
            tone="warning"
            title={t(messages.expired(connector.name))}
            action={
              <Button variant="primary" size="sm" onClick={onConnect}>
                {t(messages.reconnect)}
              </Button>
            }
          >
            {t(messages.expiredHint)}
          </Alert>
        )}

        {needsChoice && (
          <Alert
            tone="info"
            title={t(messages.chooseTitle)}
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={onChoose}
                loading={isBusy}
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
              valueText={t(messages.progress(importing.done, importing.total))}
            />
            <p className="text-[12px] text-text-dim">{t(messages.keepUsing)}</p>
          </div>
        )}

        {integration && !isConnecting && (
          <>
            <Switch
              side="end"
              label={t(messages.auto)}
              description={t(messages.autoHint)}
              checked={integration.autoSync}
              onCheckedChange={onAutoSync}
            />
            <div className="flex flex-wrap items-center gap-2">
              <p
                role="status"
                className="min-w-0 flex-1 text-[12px] text-text-dim"
              >
                {t(status)}
              </p>
              <Button variant="ghost" size="sm" onClick={askToDisconnect}>
                {t(messages.disconnect)}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<Icon name="refresh" size={14} />}
                onClick={onSync}
                loading={isBusy}
              >
                {t(messages.update)}
              </Button>
            </div>
          </>
        )}
      </div>

      <AlertDialog
        open={isAskingToDisconnect}
        title={t(messages.disconnectDialog(connector.name))}
        cancelLabel={t(frogMessages.cancel)}
        confirmLabel={t(messages.disconnect)}
        onConfirm={disconnect}
        onOpenChange={whenClosed(cancelDisconnect)}
      >
        {t(messages.disconnectQuestion)}
      </AlertDialog>
    </Card>
  );
}
