"use client";

import { toast } from "@niloodev/frog-ui";
import { useCallback } from "react";

import type { ServiceId } from "@/core/models/integrations";
import { connectorOf } from "@/modules/integrations/connectors";
import { INTEGRATIONS_TAB } from "@/modules/integrations/integrations.constants";
import { integrationMessages } from "@/modules/integrations/integrations.messages";
import { connectService, syncService } from "@/modules/integrations/services";
import type { SyncOutcome } from "@/modules/integrations/services";
import { useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import { messages } from "./useSyncNotice.messages";

const shown = new Map<ServiceId, number>();

/** Says what went wrong in a sync. Nobody hears twice about the same trouble, except who asked for the sync. */
export function useSyncNotice() {
  const t = useText();
  const store = useAppStore();

  return useCallback(
    (
      service: ServiceId,
      outcome: SyncOutcome,
      { isAsked = false }: { isAsked?: boolean } = {},
    ) => {
      const previous = shown.get(service);
      if (outcome.ok) {
        if (previous !== undefined) toast.dismiss(previous);
        shown.delete(service);
        return;
      }
      if (!isAsked && !outcome.isNews) return;
      if (previous !== undefined) toast.dismiss(previous);

      const { name } = connectorOf(service);
      const { integrations, openAccountTab } = store.getState();
      const lastSyncAt =
        integrations.services[service].integration?.lastSyncAt ?? null;

      if (outcome.problem === "expired")
        shown.set(
          service,
          toast({
            title: t(integrationMessages.expired(name)),
            description: t(integrationMessages.expiredHint),
            tone: "warning",
            action: {
              label: t(integrationMessages.reconnect),
              onClick: () => {
                openAccountTab(INTEGRATIONS_TAB);
                void connectService(store, service).then((isConnected) =>
                  isConnected ? syncService(store, service) : undefined,
                );
              },
            },
          }),
        );
      else if (outcome.isNews && lastSyncAt)
        shown.set(
          service,
          toast({
            title: t(messages.stale(name)),
            description: t(messages.lastSync(lastSyncAt)),
            tone: "warning",
            duration: Infinity,
          }),
        );
      else
        toast({
          title: t(outcome.error ?? integrationMessages.offline(name)),
          tone: "danger",
        });
    },
    [store, t],
  );
}
