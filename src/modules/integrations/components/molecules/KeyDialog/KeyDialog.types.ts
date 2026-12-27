import type { KeyGuide } from "@/modules/integrations/integrations.types";
import type { Message } from "@/shared/i18n";

export interface KeyDialogProps {
  guide: KeyGuide;
  /** Gets a key that was tested and works. Gives back what went wrong with it, or null. */
  onDone: (key: string) => Promise<Message | null>;
  onClose: () => void;
}
