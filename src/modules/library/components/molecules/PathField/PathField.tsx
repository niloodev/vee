"use client";

import { Button, Input } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./PathField.messages";
import { usePathField } from "./PathField.hook";
import type { PathFieldProps } from "./PathField.types";

export function PathField({
  label,
  kind,
  value,
  onChange,
  onPickProgram,
  placeholder,
  hint,
}: PathFieldProps) {
  const t = useText();
  const { error, browse } = usePathField({
    kind,
    onChange,
    onPickProgram,
  });

  return (
    <Input
      label={label}
      maxLength={2000}
      spellCheck={false}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      hint={hint}
      error={error && t(error)}
      suffix={
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon name="folder" size={14} />}
          aria-label={t(messages.browseFor(label))}
          onClick={browse}
        >
          {t(messages.browse)}
        </Button>
      }
    />
  );
}
