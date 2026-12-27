"use client";

import { toast } from "@niloodev/frog-ui";
import { useCallback } from "react";

import type { ServiceId } from "@/core/models/integrations";
import {
  dismissNotice,
  useSyncNotice,
} from "@/modules/integrations/hooks/useSyncNotice";
import {
  cancelConnection,
  changeIntegration,
  connectService,
  disconnectService,
  importChosen,
  loadIntegrations,
  previewImport,
  stopImport,
  syncService,
} from "@/modules/integrations/services";
import type { ConnectOptions } from "@/modules/integrations/integrations.types";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import { messages } from "./useIntegrations.messages";

/** What can be done with the services, for any screen. Trouble shows up as a notice. */
export function useIntegrations() {
  const t = useText();
  const store = useAppStore();
  const { integrations, setImportPreview } = useApp();
  const tellOutcome = useSyncNotice();

  const openPreview = useCallback(
    async (service: ServiceId) =>
      tellOutcome(service, await previewImport(store, service), {
        isAsked: true,
      }),
    [store, tellOutcome],
  );

  /** One notice for all of them, with what changed. */
  const syncAll = useCallback(
    async (list: ServiceId[]) => {
      const outcomes = await Promise.all(
        list.map(async (service) => {
          const outcome = await syncService(store, service);
          tellOutcome(service, outcome, { isAsked: true });
          return outcome;
        }),
      );
      const counts = outcomes.map((outcome) =>
        outcome.ok ? outcome.added + outcome.changed : null,
      );
      if (counts.includes(null)) return;
      const total = counts.reduce<number>(
        (sum, count) => sum + (count ?? 0),
        0,
      );
      toast({ title: t(messages.updated(total)), tone: "success" });
    },
    [store, t, tellOutcome],
  );

  const connect = useCallback(
    async (service: ServiceId, options?: ConnectOptions) => {
      if (!(await connectService(store, service, options))) return;
      dismissNotice(service);
      const { integration } = store.getState().integrations.services[service];
      if (integration?.imported) await syncAll([service]);
      else await openPreview(service);
    },
    [store, openPreview, syncAll],
  );

  const importTitles = useCallback(
    async (chosen: ReadonlySet<string>) => {
      const { preview: open } = store.getState().integrations;
      if (!open) return;
      setImportPreview(null);
      const result = await importChosen(
        store,
        open.service,
        open.titles,
        chosen,
      );
      if (!result.ok) {
        if (!result.error) return;
        toast({ title: t(result.error), tone: "danger" });
        return;
      }
      if (result.failed > 0)
        toast({ title: t(messages.notAll(result.failed)), tone: "warning" });
      else
        toast({ title: t(messages.imported(result.added)), tone: "success" });
    },
    [store, setImportPreview, t],
  );

  return {
    ...integrations,
    connect,
    cancel: cancelConnection,
    stopImport: (service: ServiceId) => void stopImport(store, service),
    disconnect: useCallback(
      (service: ServiceId) => {
        dismissNotice(service);
        return disconnectService(store, service);
      },
      [store],
    ),
    setAutoSync: useCallback(
      (service: ServiceId, autoSync: boolean) =>
        changeIntegration(store, service, { autoSync }),
      [store],
    ),
    openPreview,
    closePreview: () => setImportPreview(null),
    importTitles,
    syncAll,
    retry: () => void loadIntegrations(store),
  };
}
