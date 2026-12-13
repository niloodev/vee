export interface ColorPickerProps {
  label: string;
  hint: string;
  value: string;
  /** Color in use while none is picked. Without it, the picker shows that there is none. */
  fallback?: string;
  presets: string[];
  /** Warns about colors that are hard to read as text. */
  isForText?: boolean;
  onPick: (color: string) => void;
  onReset: () => void;
}
