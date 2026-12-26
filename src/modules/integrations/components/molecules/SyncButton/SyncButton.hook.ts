"use client";

import { toast } from "@niloodev/frog-ui";

import { CONNECTORS } from "@/modules/integrations/connectors";
import { useIntegrations } from "@/modules/integrations/hooks";
import { INTEGRATIONS_TAB } from "@/modules/integrations/integrations.constants";
import { useApp } from "@/modules/shell/store/appSlice";
import { useText } from "@/shared/i18n";

import { messages } from "./SyncButton.messages";

export function useSyncButton() {
  const t = useText();
  const { openAccountTab } = useApp();
  const { services, sync } = useIntegrations();

  const connected = CONNECTORS.filter(({ id }) => services[id].integration);
  const isBusy = connected.some(
    ({ id }) => services[id].activity.status !== "idle",
  );
  const trouble = connected.find(
    ({ id }) => services[id].integration?.needsReconnect,
  );
  const undecided = connected.find(
    ({ id }) => !services[id].integration?.imported,
  );
  const oldest = connected
    .map(({ id }) => services[id].integration?.lastSyncAt ?? null)
    .sort((a, b) => (a ?? "").localeCompare(b ?? ""))
    .at(0);

  const syncAll = async () => {
    if (isBusy) return;
    const outcomes = await Promise.all(connected.map(({ id }) => sync(id)));
    if (!outcomes.every((outcome) => outcome.ok)) return;
    const updated = outcomes.reduce(
      (total, outcome) =>
        outcome.ok ? total + outcome.added + outcome.changed : total,
      0,
    );
    toast({ title: t(messages.done(updated)), tone: "success" });
  };

  return {
    isShown: connected.length > 0,
    isBusy,
    call: trouble
      ? messages.reconnect
      : undecided && !isBusy
        ? messages.choose
        : null,
    tone: trouble ? ("warning" as const) : ("info" as const),
    hint: isBusy ? messages.updating : messages.update(oldest ?? null),
    openSettings: () => openAccountTab(INTEGRATIONS_TAB),
    syncAll,
  };
}
