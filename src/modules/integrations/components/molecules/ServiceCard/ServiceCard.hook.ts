"use client";

import { toast } from "@niloodev/frog-ui";
import { useEffect, useRef, useState } from "react";

import type { Account } from "@/modules/integrations/integrations.types";
import { useOpenState } from "@/shared/hooks";
import { useText } from "@/shared/i18n";

import { activityLabel } from "@/modules/integrations/integrations.utils";
import { messages } from "./ServiceCard.messages";
import type { CardStage, ServiceCardProps } from "./ServiceCard.types";

const stageOf = ({
  integration,
  activity,
}: ServiceCardProps["state"]): CardStage => {
  if (activity.status === "connecting") return "connecting";
  if (!integration) return "disconnected";
  if (integration.needsReconnect) return "expired";
  if (activity.status === "importing") return "importing";
  return integration.imported ? "ready" : "choosing";
};

const DOTS = {
  disconnected: "neutral",
  connecting: "info",
  expired: "warning",
  importing: "success",
  choosing: "success",
  ready: "success",
} as const satisfies Record<CardStage, string>;

export function useServiceCard({
  connector,
  state,
  onConnect,
  onDisconnect,
}: ServiceCardProps) {
  const t = useText();
  const disconnection = useOpenState();
  const keyDialog = useOpenState();
  const cardRef = useRef<HTMLDivElement>(null);
  const hasFocus = useRef(false);
  const { integration, activity } = state;
  const stage = stageOf(state);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState<string>();
  const readsHere = Boolean(connector.full ?? connector.accounts);
  const isLocal = readsHere && integration?.access === "";
  const canPick = stage === "disconnected";

  useEffect(() => {
    if (!canPick || !connector.accounts) return;
    let isOld = false;
    void connector.accounts().then((found) => {
      if (!isOld) setAccounts(found);
    });
    return () => {
      isOld = true;
    };
  }, [canPick, connector]);

  /**
   * Native listeners: a dialog gives the focus back in the middle of a React update, when `onFocus` does not fire.
   * Leaving without a destination is the button going away, or the window: the card still has the focus.
   */
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const enter = () => {
      hasFocus.current = true;
    };
    const leave = ({ relatedTarget }: FocusEvent) => {
      if (relatedTarget)
        hasFocus.current = card.contains(relatedTarget as Node);
    };
    card.addEventListener("focusin", enter);
    card.addEventListener("focusout", leave);
    return () => {
      card.removeEventListener("focusin", enter);
      card.removeEventListener("focusout", leave);
    };
  }, []);

  /** Each stage has its own buttons: when the focused one goes away, the card keeps the focus. */
  useEffect(() => {
    const isLost = document.activeElement === document.body;
    if (hasFocus.current && isLost) cardRef.current?.focus();
  }, [stage]);

  const { openAgain } = connector;
  const identity = () => {
    if (stage === "connecting")
      return openAgain ? messages.waiting : messages.looking;
    if (!integration) return messages.notConnected;
    if (integration.needsReconnect) return messages.lost;
    return integration.accountName
      ? messages.connectedAs(integration.accountName)
      : messages.connected;
  };

  return {
    cardRef,
    stage,
    dot: DOTS[stage],
    identity: identity(),
    news: activityLabel(activity),
    isReading: activity.status === "reading",
    importing: activity.status === "importing" ? activity : null,
    accounts: canPick && accounts.length > 1 ? accounts : [],
    isOutside: accounts.length === 0,
    accountId,
    setAccountId,
    connect: () => onConnect({ accountId }),
    reconnect: () => onConnect(),
    connectAll: () => onConnect({ isFull: true }),
    canConnectAll: isLocal && (stage === "ready" || stage === "choosing"),
    keyGuide:
      keyDialog.isOpen && integration
        ? connector.full?.guideOf?.(integration)
        : undefined,
    askForKey: connector.full?.guideOf && keyDialog.open,
    lostKey: stage === "expired" && integration?.access === "key",
    closeKey: keyDialog.close,
    connectWithKey: async (key: string) => {
      onConnect({ accountId: integration?.accountId, key });
      return null;
    },
    disconnectQuestion: messages.disconnectQuestion(
      isLocal ? "local" : (integration?.access ?? ""),
    ),
    openAgain:
      openAgain &&
      (async () => {
        const error = await openAgain();
        if (error) toast({ title: t(error), tone: "danger" });
      }),
    isAskingToDisconnect: disconnection.isOpen,
    askToDisconnect: disconnection.open,
    cancelDisconnect: disconnection.close,
    disconnect: () => {
      disconnection.close();
      onDisconnect();
    },
  };
}
