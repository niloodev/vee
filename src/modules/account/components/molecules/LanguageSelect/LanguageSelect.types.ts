import type { LanguagePreference } from "@/shared/i18n";

export interface LanguageSelectProps {
  value: LanguagePreference;
  onChange: (language: LanguagePreference) => void;
}
