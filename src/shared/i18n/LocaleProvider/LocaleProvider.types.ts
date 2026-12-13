import type { ReactNode } from "react";

import type { LanguagePreference } from "../i18n.types";

export interface LocaleProviderProps {
  preference: LanguagePreference;
  children: ReactNode;
}
