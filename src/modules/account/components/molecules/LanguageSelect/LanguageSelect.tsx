import { Select } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import type { LanguagePreference } from "@/shared/i18n";

import { LANGUAGE_OPTIONS } from "./LanguageSelect.constants";
import { messages } from "./LanguageSelect.messages";
import type { LanguageSelectProps } from "./LanguageSelect.types";

export function LanguageSelect({ value, onChange }: LanguageSelectProps) {
  const t = useText();

  return (
    <Select
      label={t(messages.language)}
      options={LANGUAGE_OPTIONS.map((option) => ({
        value: option.value,
        label: t(option.label),
      }))}
      value={value}
      onChange={(event) => onChange(event.target.value as LanguagePreference)}
    />
  );
}
