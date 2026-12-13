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
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <Input
          label={label}
          maxLength={2000}
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          hint={hint}
          error={error && t(error)}
        />
      </div>
      <Button
        variant="secondary"
        className="mt-[24px]"
        icon={<Icon name="folder" size={14} />}
        aria-label={t(messages.browseFor(label))}
        onClick={browse}
      >
        {t(messages.browse)}
      </Button>
    </div>
  );
}
