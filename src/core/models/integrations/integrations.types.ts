import { z } from "zod";

import {
  integrationSchema,
  linkSchema,
  serviceSchema,
} from "./integrations.schemas";

export type ServiceId = z.infer<typeof serviceSchema>;
export type IIntegration = z.infer<typeof integrationSchema>;
export type ILink = z.infer<typeof linkSchema>;

export interface IntegrationRow {
  service: string;
  accountId: string;
  accountName: string;
  access: string;
  autoSync: number;
  imported: number;
  lastSyncAt: string | null;
  needsReconnect: number;
  staleNotified: number;
}

export interface IIntegrationModels {
  getIntegrations: () => Promise<IIntegration[]>;
  saveIntegration: (integration: IIntegration) => Promise<IIntegration>;
  /** Forgets a service and every link of it. The items stay. */
  deleteIntegration: (service: ServiceId) => Promise<void>;
  getLinks: (service: ServiceId) => Promise<ILink[]>;
  saveLink: (link: ILink) => Promise<ILink>;
  /** Forgets the links of every service, so the next import asks again. */
  clearLinks: () => Promise<void>;
}
