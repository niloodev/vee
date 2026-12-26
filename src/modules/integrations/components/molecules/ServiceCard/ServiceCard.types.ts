import type { ServiceState } from "@/modules/integrations/store/integrationsSlice";
import type { Connector } from "@/modules/integrations/integrations.types";

export interface ServiceCardProps {
  connector: Connector;
  state: ServiceState;
  onConnect: () => void;
  onCancel: () => void;
  onDisconnect: () => void;
  onAutoSync: (isOn: boolean) => void;
  onChoose: () => void;
  onSync: () => void;
}
