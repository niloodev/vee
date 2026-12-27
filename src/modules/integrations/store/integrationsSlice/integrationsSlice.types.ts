import type { IIntegration, ServiceId } from "@/core/models/integrations";
import type { NewTitle } from "@/modules/integrations/engine";
import type { Message } from "@/shared/i18n";
import type { LoadStatus } from "@/shared/types";

export type ServiceActivity =
  | { status: "idle" }
  | { status: "connecting" }
  | { status: "reading" }
  | { status: "syncing" }
  | { status: "importing"; done: number; total: number };

export interface ServiceState {
  integration: IIntegration | null;
  activity: ServiceActivity;
  /** Why the last thing the person asked for did not work. */
  error: Message | null;
}

/** What the first import would bring, waiting for the person to choose. */
export interface ImportPreview {
  service: ServiceId;
  titles: NewTitle[];
}

export interface IntegrationsState {
  integrations: {
    status: LoadStatus;
    services: Record<ServiceId, ServiceState>;
    preview: ImportPreview | null;
  };
}

export interface IntegrationsActions {
  setIntegrations: (integrations: IIntegration[]) => void;
  setIntegrationsFailed: () => void;
  changeService: (service: ServiceId, change: Partial<ServiceState>) => void;
  setImportPreview: (preview: ImportPreview | null) => void;
}

export type IntegrationsSlice = IntegrationsState & IntegrationsActions;
