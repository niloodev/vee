import type { ServiceId } from "@/core/models/integrations";
import type { Connector } from "@/modules/integrations/integrations.types";

import { steam } from "./steam";
import { stremio } from "./stremio";

/** The services Vee can read from, in the order they are shown. */
export const CONNECTORS: Connector[] = [stremio, steam];

export const connectorOf = (service: ServiceId) => {
  const connector = CONNECTORS.find(({ id }) => id === service);
  if (!connector) throw new Error(`There is no connector for ${service}`);
  return connector;
};
