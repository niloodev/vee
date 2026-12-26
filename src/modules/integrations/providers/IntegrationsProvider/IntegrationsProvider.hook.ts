"use client";

import { useEffect, useEffectEvent, useRef } from "react";

import type { ServiceId } from "@/core/models/integrations";
import { CONNECTORS } from "@/modules/integrations/connectors";
import { useSyncNotice } from "@/modules/integrations/hooks";
import { loadIntegrations, syncService } from "@/modules/integrations/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";

import { FOCUS_GAP, SYNC_EVERY } from "./IntegrationsProvider.constants";

/** Keeps the library up to date with the services that sync by themselves: when the app opens, when the person comes back to the window, every 15 minutes, and when a service writes its files. */
export function useIntegrationsProvider() {
  const store = useAppStore();
  const { integrations, items } = useApp();
  const tellOutcome = useSyncNotice();
  const lastRound = useRef(0);
  const isReady = integrations.status === "ready" && items.status === "ready";

  const automatic = CONNECTORS.map(({ id }) => id).filter(
    (id) => integrations.services[id].integration?.autoSync,
  );
  const automaticKey = automatic.join();

  const sync = useEffectEvent(async (service: ServiceId, isQuick: boolean) => {
    const outcome = await syncService(store, service, { isQuick });
    if (!isQuick) tellOutcome(service, outcome);
  });

  const syncAll = useEffectEvent(() => {
    lastRound.current = Date.now();
    automatic.forEach((service) => void sync(service, false));
  });

  useEffect(() => {
    void loadIntegrations(store);
  }, [store]);

  useEffect(() => {
    if (!isReady || automaticKey === "") return;
    syncAll();
    const timer = setInterval(() => syncAll(), SYNC_EVERY);
    const onFocus = () => {
      if (Date.now() - lastRound.current > FOCUS_GAP) syncAll();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [isReady, automaticKey]);

  const startWatching = useEffectEvent(() =>
    automatic.map((service) => {
      const { integration } = integrations.services[service];
      const connector = CONNECTORS.find(({ id }) => id === service);
      return integration
        ? connector?.watch?.(integration, () => void sync(service, true))
        : undefined;
    }),
  );

  const watchedKey = automatic
    .map((id) => integrations.services[id].integration?.accountId)
    .join();

  useEffect(() => {
    if (!isReady) return;
    const stops = startWatching();
    return () => stops.forEach((stop) => stop?.());
  }, [isReady, automaticKey, watchedKey]);
}
