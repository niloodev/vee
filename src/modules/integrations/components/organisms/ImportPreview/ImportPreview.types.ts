import type { ImportPreview as Preview } from "@/modules/integrations/store/integrationsSlice";

export interface ImportPreviewProps {
  preview: Preview;
  onImport: (chosen: ReadonlySet<string>) => void;
  onClose: () => void;
}
