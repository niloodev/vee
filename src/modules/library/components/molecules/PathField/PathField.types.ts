import type { PickedFileKind } from "@/core/models/launcher";

export interface PathFieldProps {
  label: string;
  kind: PickedFileKind;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
}
