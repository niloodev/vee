"use client";

import { toast } from "@niloodev/frog-ui";
import { useEffect, useRef } from "react";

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
  connecting: "neutral",
  expired: "warning",
  importing: "success",
  choosing: "success",
  ready: "success",
} as const satisfies Record<CardStage, string>;

export function useServiceCard({
  connector,
  state,
  onConnect,
  onCancel,
  onStop,
  onDisconnect,
}: ServiceCardProps) {
  const t = useText();
  const disconnection = useOpenState();
  const cardRef = useRef<HTMLDivElement>(null);
  const hasActed = useRef(false);
  const { integration, activity } = state;
  const stage = stageOf(state);

  /** Each stage has its own buttons: the one just pressed is gone, and the focus would go with it. Waiting ends by itself, so it still counts. */
  useEffect(() => {
    const isLost = document.activeElement === document.body;
    if (hasActed.current && isLost) cardRef.current?.focus();
    if (stage !== "connecting") hasActed.current = false;
  }, [stage]);

  const acting = (act: () => void) => () => {
    hasActed.current = true;
    act();
  };

  const identity = () => {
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
    connect: acting(onConnect),
    cancel: acting(onCancel),
    stop: acting(onStop),
    openAgain: async () => {
      const error = await connector.openAgain();
      if (error) toast({ title: t(error), tone: "danger" });
    },
    isAskingToDisconnect: disconnection.isOpen,
    askToDisconnect: disconnection.open,
    cancelDisconnect: disconnection.close,
    disconnect: acting(() => {
      disconnection.close();
      onDisconnect();
    }),
  };
}
