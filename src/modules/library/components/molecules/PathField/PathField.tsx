"use client";

import { Button, Icon, Input } from "@/shared/components/atoms";

import { usePathField } from "./PathField.hook";
import type { PathFieldProps } from "./PathField.types";

export function PathField({
  label,
  kind,
  value,
  onChange,
  placeholder,
  hint,
}: PathFieldProps) {
  const { error, browse } = usePathField({ kind, onChange });

  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <Input
          label={label}
          mono
          maxLength={2000}
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          hint={hint}
          error={error}
        />
      </div>
      <Button
        variant="secondary"
        className="mt-[24px]"
        icon={<Icon name="folder" size={14} />}
        aria-label={`Browse for ${label}`}
        onClick={browse}
      >
        Browse
      </Button>
    </div>
  );
}
