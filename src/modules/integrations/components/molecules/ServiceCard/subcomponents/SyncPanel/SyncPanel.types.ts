import type { IIntegration } from "@/core/models/integrations";
import type { ServiceActivity } from "@/modules/integrations/store/integrationsSlice";

export interface SyncPanelProps {
  integration: IIntegration;
  /** What is going on now is shown instead of when it was last updated. */
  activity: ServiceActivity;
  onAutoSync: (isOn: boolean) => void;
  onChoose: () => void;
  onSync: () => void;
  onDisconnect: () => void;
}
