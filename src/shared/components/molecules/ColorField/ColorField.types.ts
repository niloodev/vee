import type { Message } from "@/shared/i18n";

/** A ready color and the name read aloud for it. */
export interface ColorPreset {
  value: string;
  label: Message;
}

export interface ColorFieldProps {
  label: string;
  hint: string;
  /** `#rrggbb`, or `""` for none. */
  value: string;
  /** Color in use while none is picked. Without it, empty means no color. */
  fallback?: string;
  presets: readonly ColorPreset[];
  /** Warns about colors that are hard to read as text. */
  isForText?: boolean;
  onValueChange: (color: string) => void;
}
