import type { IIntegration } from "@/core/models/integrations";
import type { ImportPreview as Preview } from "@/modules/integrations/store/integrationsSlice";

export interface ImportPreviewProps {
  preview: Preview;
  integration: IIntegration | null;
  onImport: (chosen: ReadonlySet<string>) => void;
  onClose: () => void;
  /** Where the focus goes when the button that opened it is gone. */
  finalFocus: () => HTMLElement | null;
}
