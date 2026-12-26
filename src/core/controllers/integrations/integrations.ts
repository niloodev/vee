import {
  clearLinks as clearLinksModel,
  deleteIntegration as deleteIntegrationModel,
  getIntegrations as getIntegrationsModel,
  getLinks as getLinksModel,
  integrationSchema,
  linkSchema,
  saveIntegration as saveIntegrationModel,
  saveLink as saveLinkModel,
} from "@/core/models/integrations";

import { integrationErrors } from "./integrations.errors";
import { IIntegrationController } from "./integrations.types";

export const getIntegrations: IIntegrationController["getIntegrations"] =
  async () => {
    try {
      return {
        message: "Integrations loaded",
        payload: await getIntegrationsModel(),
      };
    } catch (error) {
      console.error("getIntegrations failed:", error);
      return { error: integrationErrors.notLoaded };
    }
  };

export const saveIntegration: IIntegrationController["saveIntegration"] =
  async (integration) => {
    const parsed = integrationSchema.safeParse(integration);
    if (!parsed.success) return { error: integrationErrors.notValid };
    try {
      const saved = await saveIntegrationModel(parsed.data);
      return { message: "Integration saved", payload: saved };
    } catch (error) {
      console.error("saveIntegration failed:", error);
      return { error: integrationErrors.notSaved };
    }
  };

export const deleteIntegration: IIntegrationController["deleteIntegration"] =
  async (service) => {
    try {
      await deleteIntegrationModel(service);
      return { message: "Integration forgotten", payload: null };
    } catch (error) {
      console.error("deleteIntegration failed:", error);
      return { error: integrationErrors.notSaved };
    }
  };

export const getLinks: IIntegrationController["getLinks"] = async (service) => {
  try {
    return { message: "Links loaded", payload: await getLinksModel(service) };
  } catch (error) {
    console.error("getLinks failed:", error);
    return { error: integrationErrors.notLoaded };
  }
};

export const saveLink: IIntegrationController["saveLink"] = async (link) => {
  const parsed = linkSchema.safeParse(link);
  if (!parsed.success) return { error: integrationErrors.notValid };
  try {
    return { message: "Link saved", payload: await saveLinkModel(parsed.data) };
  } catch (error) {
    console.error("saveLink failed:", error);
    return { error: integrationErrors.notSaved };
  }
};

export const clearLinks: IIntegrationController["clearLinks"] = async () => {
  try {
    await clearLinksModel();
    return { message: "Links cleared", payload: null };
  } catch (error) {
    console.error("clearLinks failed:", error);
    return { error: integrationErrors.notSaved };
  }
};
