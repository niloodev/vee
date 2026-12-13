import type { IAccount } from "@/core/models/account";
import type { AlertTone } from "@niloodev/frog-ui";

import type { IconName } from "@/shared/components/atoms";
import type { LanguagePreference, Message } from "@/shared/i18n";

export interface AccountNotice {
  message: Message;
  tone: Extract<AlertTone, "success" | "danger">;
}

export type AccountTab =
  "profile" | "games" | "covers" | "theme" | "mcp" | "data";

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
