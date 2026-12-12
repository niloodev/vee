import type { IAccount } from "@/core/models/account";
import type { AlertTone, IconName } from "@/shared/components/atoms";

export interface AccountNotice {
  message: string;
  tone: Extract<AlertTone, "success" | "danger">;
}

export type AccountTab =
  "profile" | "games" | "covers" | "theme" | "mcp" | "data";

export interface AccountTabDef {
  id: AccountTab;
  label: string;
  icon: IconName;
}

export interface AccountTabProps {
  draft: IAccount;
  setField: <K extends keyof IAccount>(key: K, value: IAccount[K]) => void;
}
