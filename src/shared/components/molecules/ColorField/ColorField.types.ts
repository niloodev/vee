export interface ColorFieldProps {
  label: string;
  hint: string;
  /** `#rrggbb`, or `""` for none. */
  value: string;
  /** Color in use while none is picked. Without it, empty means no color. */
  fallback?: string;
  presets: readonly string[];
  /** Warns about colors that are hard to read as text. */
  isForText?: boolean;
  onValueChange: (color: string) => void;
}
