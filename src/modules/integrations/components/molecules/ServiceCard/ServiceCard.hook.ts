"use client";

import { useOpenState } from "@/shared/hooks";

import { messages } from "./ServiceCard.messages";
import type { ServiceCardProps } from "./ServiceCard.types";

export function useServiceCard({ state, onDisconnect }: ServiceCardProps) {
  const disconnection = useOpenState();
  const { integration, activity } = state;

  const describe = () => {
    if (activity.status === "reading") return messages.reading;
    if (activity.status === "syncing") return messages.syncing;
    return integration?.lastSyncAt
      ? messages.updated(integration.lastSyncAt)
      : messages.never;
  };

  return {
    isConnecting: activity.status === "connecting",
    isBusy: activity.status !== "idle",
    importing: activity.status === "importing" ? activity : null,
    needsChoice:
      integration !== null &&
      !integration.imported &&
      !integration.needsReconnect &&
      activity.status !== "importing" &&
      activity.status !== "connecting",
    account: integration?.accountName
      ? messages.connectedAs(integration.accountName)
      : messages.connected,
    status: describe(),
    isAskingToDisconnect: disconnection.isOpen,
    askToDisconnect: disconnection.open,
    cancelDisconnect: disconnection.close,
    disconnect: () => {
      disconnection.close();
      onDisconnect();
    },
  };
}
