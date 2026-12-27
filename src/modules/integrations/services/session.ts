import {
  clearLinks,
  deleteIntegration,
  getIntegrations,
  saveIntegration,
} from "@/core/controllers/integrations";
import { SERVICES } from "@/core/models/integrations";
import type { IIntegration, ServiceId } from "@/core/models/integrations";
import { connectorOf } from "@/modules/integrations/connectors";
import { INTEGRATIONS_TAB } from "@/modules/integrations/integrations.constants";
import type {
  ConnectOptions,
  ConnectResult,
} from "@/modules/integrations/integrations.types";
import { clearLibrary } from "@/modules/library/services";
import type { ItemsResult } from "@/modules/library/services";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";

import { refreshOutsideLinks } from "./outside";
import { alone } from "./queue";
import { messages } from "./services.messages";
import { integrationOf, stopWork } from "./work";

export async function loadIntegrations(store: AppStoreApi): Promise<void> {
  const result = await getIntegrations();
  const { setIntegrations, setIntegrationsFailed } = store.getState();
  if ("error" in result) {
    setIntegrationsFailed();
    return;
  }
  setIntegrations(result.payload);
  await refreshOutsideLinks(store);
}

const attempts = new Map<ServiceId, AbortController>();

export const cancelConnection = (service: ServiceId) =>
  attempts.get(service)?.abort();

const askToConnect = async (
  service: ServiceId,
  signal: AbortSignal,
  options: ConnectOptions,
): Promise<ConnectResult> => {
  try {
    return await connectorOf(service).connect(signal, options);
  } catch (error) {
    console.error(`Connecting ${service} failed:`, error);
    return { ok: false, error: messages.notConnected };
  }
};

const forgetAccess = async (service: ServiceId) => {
  try {
    return await connectorOf(service).disconnect();
  } catch (error) {
    console.error(`Disconnecting ${service} failed:`, error);
    return false;
  }
};

const isLarger = (
  before: Pick<IIntegration, "access">,
  now: Pick<IIntegration, "access">,
) => before.access === "" && now.access !== "";

/** Keeps the links of the same account. Any other starts from scratch, and one that shows more titles than before asks again what comes in. */
const saveConnection = async (
  store: AppStoreApi,
  service: ServiceId,
  account: Extract<ConnectResult, { ok: true }>["account"],
): Promise<Message | null> => {
  const previous = integrationOf(store, service);
  const kept = previous?.accountId === account.accountId ? previous : null;
  if (!kept) {
    const forgotten = await deleteIntegration(service);
    if ("error" in forgotten) return forgotten.error;
  }
  const saved = await saveIntegration({
    service,
    autoSync: previous?.autoSync ?? true,
    imported: kept !== null && !isLarger(kept, account) && kept.imported,
    lastSyncAt: kept?.lastSyncAt ?? null,
    ...account,
    needsReconnect: false,
    staleNotified: false,
  });
  if ("error" in saved) return saved.error;
  store.getState().changeService(service, { integration: saved.payload });
  return null;
};

/** Waits for the person to confirm in the service. A sync in progress stops: it still has the old access. So does a disconnection, which would delete the new one. */
export async function connectService(
  store: AppStoreApi,
  service: ServiceId,
  options: ConnectOptions = {},
): Promise<boolean> {
  cancelConnection(service);
  const isFull = Boolean(integrationOf(store, service)?.access);
  const attempt = new AbortController();
  attempts.set(service, attempt);
  const isLatest = () => attempts.get(service) === attempt;
  const { changeService } = store.getState();
  stopWork(service);
  // A key was already checked: there is nothing to wait for outside of Vee.
  const status = options.key ? "reading" : "connecting";
  changeService(service, { activity: { status }, error: null });

  const stop = (error: Message | null) => {
    if (isLatest()) {
      attempts.delete(service);
      changeService(service, { activity: { status: "idle" }, error });
    }
    return false;
  };

  await alone(service, async () => {});
  if (attempt.signal.aborted) return stop(null);
  const result = await askToConnect(service, attempt.signal, {
    isFull,
    ...options,
  });
  if (!isLatest()) return false;
  if (!result.ok) return stop(result.error);
  if (attempt.signal.aborted) {
    await forgetAccess(service);
    return stop(null);
  }

  const error = await alone(service, () =>
    saveConnection(store, service, result.account),
  );
  if (error) {
    // Without a record of the connection, nobody could delete this access later.
    await forgetAccess(service);
    return stop(error);
  }
  stop(null);
  return true;
}

/** Shows where to connect again. False for a lost key, which is changed in the card: connecting would open the login the person did not choose. */
export const openReconnection = (store: AppStoreApi, service: ServiceId) => {
  store.getState().openAccountTab(INTEGRATIONS_TAB);
  return integrationOf(store, service)?.access !== "key";
};

const closePreview = (store: AppStoreApi, service: ServiceId) => {
  const { integrations, setImportPreview } = store.getState();
  if (integrations.preview?.service === service) setImportPreview(null);
};

/** What already came in stays, and the rest can be chosen again. */
export const stopImport = (store: AppStoreApi, service: ServiceId) => {
  stopWork(service);
  store.getState().changeService(service, { activity: { status: "idle" } });
  return refreshOutsideLinks(store);
};

/** Stops what is running, deletes the access and forgets the links. The items stay in the library. */
export async function disconnectService(
  store: AppStoreApi,
  service: ServiceId,
): Promise<boolean> {
  cancelConnection(service);
  attempts.delete(service);
  stopWork(service);
  closePreview(store, service);
  const { changeService } = store.getState();
  const integration = integrationOf(store, service);
  changeService(service, {
    integration: null,
    activity: { status: "idle" },
    error: null,
  });

  const error = await alone(service, async () => {
    if (!(await forgetAccess(service))) return messages.notDisconnected;
    const forgotten = await deleteIntegration(service);
    return "error" in forgotten ? forgotten.error : null;
  });
  if (error) changeService(service, { integration, error });
  await refreshOutsideLinks(store);
  return error === null;
}

const aloneInAll = <T>(work: () => Promise<T>): Promise<T> =>
  SERVICES.reduce<() => Promise<T>>(
    (next, service) => () => alone(service, next),
    work,
  )();

/**
 * Empties the library and forgets what came from where, so the person can choose again. An import in
 * progress stops first: otherwise the rest of it would land in the empty library.
 */
export function emptyLibrary(store: AppStoreApi): Promise<ItemsResult> {
  SERVICES.forEach((service) => {
    if (attempts.has(service)) return;
    stopWork(service);
    closePreview(store, service);
    store.getState().changeService(service, { activity: { status: "idle" } });
  });

  return aloneInAll(async () => {
    const { setItems, setMonthMinutes, changeService } = store.getState();
    const cleared = await clearLibrary({ setItems, setMonthMinutes });
    // The history can fail after the items are gone, and then the links have to go too.
    if (!cleared.ok && store.getState().items.data.length > 0) return cleared;

    const forgotten = await clearLinks();
    if ("error" in forgotten) return { ok: false, error: forgotten.error };
    for (const service of SERVICES) {
      const integration = integrationOf(store, service);
      if (integration)
        changeService(service, {
          integration: { ...integration, imported: false },
        });
    }
    await refreshOutsideLinks(store);
    return cleared;
  });
}
