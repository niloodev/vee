import { saveIntegration } from "@/core/controllers/integrations";
import type { IIntegration, ServiceId } from "@/core/models/integrations";
import { connectorOf } from "@/modules/integrations/connectors";
import type { Connector } from "@/modules/integrations/integrations.types";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";

import { savingOne } from "./queue";

/** A long work on a service. It has to ask, before each write, whether it still matters. */
export interface Work {
  store: AppStoreApi;
  connector: Connector;
  /** False after the person disconnects, connects again or empties the library. */
  isCurrent: () => boolean;
}

/** Something that should be in the database is not. */
export class NotStored extends Error {
  constructor(readonly reason: Message) {
    super(reason.en);
  }
}

export const integrationOf = (store: AppStoreApi, service: ServiceId) =>
  store.getState().integrations.services[service].integration;

const rounds = new Map<ServiceId, number>();

export const roundOf = (service: ServiceId) => rounds.get(service) ?? 0;

/** Makes the work in progress give up before its next write. */
export const stopWork = (service: ServiceId) =>
  void rounds.set(service, roundOf(service) + 1);

export const startWork = (store: AppStoreApi, service: ServiceId): Work => {
  const round = roundOf(service);
  return {
    store,
    connector: connectorOf(service),
    isCurrent: () =>
      roundOf(service) === round && integrationOf(store, service) !== null,
  };
};

/** Stores a change of a service, unless it was disconnected in the meantime. */
export const changeIntegration = (
  store: AppStoreApi,
  service: ServiceId,
  change: Partial<IIntegration>,
): Promise<boolean> =>
  savingOne(service, async () => {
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
  });
