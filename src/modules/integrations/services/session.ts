import {
  clearLinks,
  deleteIntegration,
  getIntegrations,
  saveIntegration,
} from "@/core/controllers/integrations";
import type { IIntegration, ServiceId } from "@/core/models/integrations";
import { connectorOf } from "@/modules/integrations/connectors";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";

import { alone } from "./queue";
import { messages } from "./services.messages";

export const integrationOf = (store: AppStoreApi, service: ServiceId) =>
  store.getState().integrations.services[service].integration;

/** Stores a change of a service, unless it was disconnected in the meantime. */
export async function changeIntegration(
  store: AppStoreApi,
  service: ServiceId,
  change: Partial<IIntegration>,
): Promise<boolean> {
  const current = integrationOf(store, service);
  if (!current) return false;
  const { changeService } = store.getState();
  const result = await saveIntegration({ ...current, ...change });
  if ("error" in result) {
    changeService(service, { error: result.error });
    return false;
  }
  if (!integrationOf(store, service)) return false;
  changeService(service, { integration: result.payload });
  return true;
}

export async function loadIntegrations(store: AppStoreApi): Promise<void> {
  const result = await getIntegrations();
  const { setIntegrations, setIntegrationsFailed } = store.getState();
  if ("error" in result) setIntegrationsFailed();
  else setIntegrations(result.payload);
}

const attempts = new Map<ServiceId, AbortController>();

export const cancelConnection = (service: ServiceId) =>
  attempts.get(service)?.abort();

/** Waits for the person to confirm in the service. Another account starts from scratch; the same one keeps its links. */
export async function connectService(
  store: AppStoreApi,
  service: ServiceId,
): Promise<boolean> {
  cancelConnection(service);
  const attempt = new AbortController();
  attempts.set(service, attempt);
  const { changeService } = store.getState();
  changeService(service, { activity: { status: "connecting" }, error: null });

  const stop = (error: (typeof messages)["notConnected"] | null) => {
    if (attempts.get(service) === attempt) {
      attempts.delete(service);
      changeService(service, { activity: { status: "idle" }, error });
    }
    return false;
  };

  const result = await connectorOf(service).connect(attempt.signal);
  if (attempt.signal.aborted) return stop(null);
  if (!result.ok) return stop(result.error);

  const previous = integrationOf(store, service);
  const isSameAccount = previous?.accountId === result.account.accountId;
  if (previous && !isSameAccount) {
    changeService(service, { integration: null });
    const forgotten = await alone(service, () => deleteIntegration(service));
    if ("error" in forgotten) return stop(forgotten.error);
  }
  const saved = await saveIntegration({
    service,
    autoSync: previous?.autoSync ?? true,
    imported: isSameAccount && (previous?.imported ?? false),
    lastSyncAt: isSameAccount ? (previous?.lastSyncAt ?? null) : null,
    ...result.account,
    needsReconnect: false,
    staleNotified: false,
  });
  if ("error" in saved) return stop(saved.error);

  changeService(service, { integration: saved.payload });
  stop(null);
  return true;
}

/** Stops what is running, deletes the access and forgets the links. The items stay in the library. */
export async function disconnectService(
  store: AppStoreApi,
  service: ServiceId,
): Promise<boolean> {
  cancelConnection(service);
  const { changeService } = store.getState();
  const integration = integrationOf(store, service);
  changeService(service, { integration: null, error: null });

  return alone(service, async () => {
    if (!(await connectorOf(service).disconnect())) {
      changeService(service, { integration, error: messages.notDisconnected });
      return false;
    }
    const forgotten = await deleteIntegration(service);
    if ("error" in forgotten)
      changeService(service, { integration, error: forgotten.error });
    return !("error" in forgotten);
  });
}

/** Forgets what came from where, for when the library is emptied. */
export async function forgetLinks(store: AppStoreApi): Promise<void> {
  const result = await clearLinks();
  if ("error" in result) return;
  const { integrations, changeService } = store.getState();
  for (const { integration } of Object.values(integrations.services))
    if (integration)
      changeService(integration.service, {
        integration: { ...integration, imported: false },
      });
}
