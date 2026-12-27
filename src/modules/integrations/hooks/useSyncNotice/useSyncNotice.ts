"use client";

import { toast } from "@niloodev/frog-ui";
import { useCallback } from "react";

import type { ServiceId } from "@/core/models/integrations";
import { connectorOf } from "@/modules/integrations/connectors";
import { integrationMessages } from "@/modules/integrations/integrations.messages";
import {
  connectService,
  openReconnection,
  previewImport,
  syncService,
} from "@/modules/integrations/services";
import type { SyncOutcome } from "@/modules/integrations/services";
import { useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import { messages } from "./useSyncNotice.messages";

const shown = new Map<ServiceId, number>();

export const dismissNotice = (service: ServiceId) => {
  const notice = shown.get(service);
  if (notice !== undefined) toast.dismiss(notice);
  shown.delete(service);
};

/** Says what went wrong in a sync. Nobody hears twice about the same trouble, except who asked for the sync. */
export function useSyncNotice() {
  const t = useText();
  const store = useAppStore();

  return useCallback(
    function tell(
      service: ServiceId,
      outcome: SyncOutcome,
      { isAsked = false }: { isAsked?: boolean } = {},
    ) {
      if (outcome.ok) {
        dismissNotice(service);
        return;
      }
      if (outcome.problem === "cancelled") return;
      if (!isAsked && !outcome.isNews) return;
      dismissNotice(service);

      const { name } = connectorOf(service);
      const integrationNow = () =>
        store.getState().integrations.services[service].integration;
      const lastSyncAt = integrationNow()?.lastSyncAt ?? null;

      const reconnect = async () => {
        if (!openReconnection(store, service)) return;
        if (!(await connectService(store, service))) return;
        dismissNotice(service);
        // Another account starts over: the person chooses what comes in.
        const next = integrationNow()?.imported
          ? await syncService(store, service)
          : await previewImport(store, service);
        tell(service, next, { isAsked: true });
      };

      if (outcome.problem === "expired")
        shown.set(
          service,
          toast({
            title: t(integrationMessages.expired(name)),
            description: t(integrationMessages.expiredHint),
            tone: "warning",
            action: {
              label: t(integrationMessages.reconnect),
              onClick: () => void reconnect(),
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
        shown.set(
          service,
          toast({
            title: t(outcome.error ?? messages.offline(name)),
            tone: "danger",
          }),
        );
    },
    [store, t],
  );
}
