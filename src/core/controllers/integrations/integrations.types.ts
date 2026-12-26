import { ControllerResult } from "@/core/controllers/controllers.types";
import { IIntegration, ILink, ServiceId } from "@/core/models/integrations";

import { integrationErrors } from "./integrations.errors";

export type IntegrationError =
  (typeof integrationErrors)[keyof typeof integrationErrors];

export interface IIntegrationController {
  getIntegrations: () => Promise<
    ControllerResult<IIntegration[], IntegrationError>
  >;
  saveIntegration: (
    integration: IIntegration,
  ) => Promise<ControllerResult<IIntegration, IntegrationError>>;
  deleteIntegration: (
    service: ServiceId,
  ) => Promise<ControllerResult<null, IntegrationError>>;
  getLinks: (
    service: ServiceId,
  ) => Promise<ControllerResult<ILink[], IntegrationError>>;
  saveLink: (link: ILink) => Promise<ControllerResult<ILink, IntegrationError>>;
  clearLinks: () => Promise<ControllerResult<null, IntegrationError>>;
}
