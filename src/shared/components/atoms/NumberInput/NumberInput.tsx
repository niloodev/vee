import { Input } from "@/shared/components/atoms/Input";

import type { NumberInputProps } from "./NumberInput.types";

const MAX = 1_000_000;

export function NumberInput({
  label,
  value,
  onChange,
  hint,
}: NumberInputProps) {
  return (
    <Input
      label={label}
      hint={hint}
      type="number"
      min={0}
      max={MAX}
      value={String(value)}
      onFocus={(event) => event.target.select()}
      onChange={(event) =>
        onChange(
          Math.min(MAX, Math.max(0, Math.trunc(Number(event.target.value)))),
        )
      }
    />
  );
}
