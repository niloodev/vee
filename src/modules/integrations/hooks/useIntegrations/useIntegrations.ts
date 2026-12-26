"use client";

import { toast } from "@niloodev/frog-ui";
import { useCallback } from "react";

import type { ServiceId } from "@/core/models/integrations";
import { useSyncNotice } from "@/modules/integrations/hooks/useSyncNotice";
import {
  cancelConnection,
  changeIntegration,
  connectService,
  disconnectService,
  importChosen,
  previewImport,
  syncService,
} from "@/modules/integrations/services";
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

  const sync = useCallback(
    async (service: ServiceId) => {
      const outcome = await syncService(store, service);
      tellOutcome(service, outcome, { isAsked: true });
      return outcome;
    },
    [store, tellOutcome],
  );

  const connect = useCallback(
    async (service: ServiceId) => {
      if (!(await connectService(store, service))) return;
      const { integration } = store.getState().integrations.services[service];
      if (integration?.imported) await sync(service);
      else await openPreview(service);
    },
    [store, openPreview, sync],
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
    disconnect: useCallback(
      (service: ServiceId) => disconnectService(store, service),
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
    sync,
  };
}
