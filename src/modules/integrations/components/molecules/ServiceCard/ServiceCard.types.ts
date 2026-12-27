import type { ServiceState } from "@/modules/integrations/store/integrationsSlice";
import type {
  ConnectOptions,
  Connector,
} from "@/modules/integrations/integrations.types";

/** What the card is about at each moment. Only what helps there is shown. */
export type CardStage =
  | "disconnected"
  | "connecting"
  | "expired"
  | "choosing"
  | "importing"
  | "ready";

export interface ServiceCardProps {
  connector: Connector;
  state: ServiceState;
  onConnect: (options?: ConnectOptions) => void;
  onCancel: () => void;
  onStop: () => void;
  onDisconnect: () => void;
  onAutoSync: (isOn: boolean) => void;
  onChoose: () => void;
  onSync: () => void;
}
