import type { StateCreator } from "zustand";

import type { AppStore } from "@/modules/shell/store/appSlice";

import type {
  IntegrationsSlice,
  ServiceState,
} from "./integrationsSlice.types";

const DISCONNECTED: ServiceState = {
  integration: null,
  activity: { status: "idle" },
  error: null,
};

export const createIntegrationsSlice: StateCreator<
  AppStore,
  [],
  [],
  IntegrationsSlice
> = (set) => ({
  integrations: {
    status: "loading",
    services: {
      stremio: DISCONNECTED,
      steam: DISCONNECTED,
      recomp: DISCONNECTED,
    },
    preview: null,
  },
  setIntegrations: (list) =>
    set(({ integrations }) => {
      const services = { ...integrations.services };
      for (const integration of list)
        services[integration.service] = {
          ...services[integration.service],
          integration,
        };
      return { integrations: { ...integrations, status: "ready", services } };
    }),
  setIntegrationsFailed: () =>
    set(({ integrations }) => ({
      integrations: { ...integrations, status: "error" },
    })),
  changeService: (service, change) =>
    set(({ integrations }) => ({
      integrations: {
        ...integrations,
        services: {
          ...integrations.services,
          [service]: { ...integrations.services[service], ...change },
        },
      },
    })),
  setImportPreview: (preview) =>
    set(({ integrations }) => ({ integrations: { ...integrations, preview } })),
});
