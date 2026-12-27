"use client";

import { CONNECTORS } from "@/modules/integrations/connectors";
import { useIntegrations } from "@/modules/integrations/hooks";
import { INTEGRATIONS_TAB } from "@/modules/integrations/integrations.constants";
import { activityLabel } from "@/modules/integrations/integrations.utils";
import { openReconnection } from "@/modules/integrations/services";
import { useApp, useAppStore } from "@/modules/shell/store/appSlice";

import { messages } from "./SyncButton.messages";

/** What needs the person first: an access that was lost, or a choice that was never made. */
export function useSyncButton() {
  const store = useAppStore();
  const { openAccountTab } = useApp();
  const { services, syncAll, connect, openPreview } = useIntegrations();

  const connected = CONNECTORS.filter(({ id }) => services[id].integration);
  const working = connected.filter(({ id }) => {
    const { integration } = services[id];
    return integration?.imported && !integration.needsReconnect;
  });
  const news = connected
    .map(({ id }) => activityLabel(services[id].activity))
    .find((label) => label !== null);
  const isBusy = news !== undefined;
  const expired = connected.find(
    ({ id }) => services[id].integration?.needsReconnect,
  );
  const undecided = connected.find(
    ({ id }) => !services[id].integration?.imported,
  );
  const oldest = working
    .map(({ id }) => services[id].integration?.lastSyncAt ?? "")
    .toSorted()
    .at(0);

  const callFor = () => {
    if (isBusy) return null;
    if (expired)
      return {
        tone: "warning" as const,
        label: messages.reconnectTo(expired.name),
        onClick: () => {
          if (openReconnection(store, expired.id)) void connect(expired.id);
        },
      };
    if (undecided)
      return {
        tone: "info" as const,
        label: messages.choose,
        onClick: () => {
          openAccountTab(INTEGRATIONS_TAB);
          void openPreview(undecided.id);
        },
      };
    return null;
  };

  return {
    call: callFor(),
    canSync: working.length > 0 || isBusy,
    isBusy,
    hint: news ?? (oldest ? messages.updated(oldest) : messages.update),
    syncAll: () => {
      if (!isBusy) void syncAll(working.map(({ id }) => id));
    },
  };
}
