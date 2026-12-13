import { untranslated } from "@/shared/i18n";
import type { LanguagePreference, Message } from "@/shared/i18n";

import { messages } from "./LanguageSelect.messages";

export const LANGUAGE_OPTIONS: {
  value: LanguagePreference;
  label: Message;
}[] = [
  { value: "", label: messages.system },
  { value: "en", label: untranslated("English") },
  { value: "pt-BR", label: untranslated("Português (Brasil)") },
];
