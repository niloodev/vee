import type { IProgram } from "@/core/models/installed";

export interface PathFieldProps {
  label: string;
  kind: "program" | "rom";
  value: string;
  onChange: (value: string) => void;
  /** Receives a program picked in the file window, with the arguments of its shortcut. */
  onPickProgram?: (program: IProgram) => void;
  placeholder?: string;
  hint?: string;
}
