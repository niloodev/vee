import type { IAccount } from "@/core/models/account";

import type { IconName } from "@/shared/components/atoms";
import type { LanguagePreference, Message } from "@/shared/i18n";

export type AccountTab =
  | "profile"
  | "integrations"
  | "games"
  | "covers"
  | "theme"
  | "mcp"
  | "data"
  | "about";

export interface AccountTabDef {
  id: AccountTab;
  label: Message;
  icon: IconName;
}

export interface ProfileTabProps extends AccountTabProps {
  setLanguage: (language: LanguagePreference) => void;
}

export interface AccountTabProps {
  draft: IAccount;
  setField: <K extends keyof IAccount>(key: K, value: IAccount[K]) => void;
}
