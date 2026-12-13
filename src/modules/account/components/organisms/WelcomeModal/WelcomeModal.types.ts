import type { AccountDraft } from "@/modules/account/account.types";
import type { LanguageSelectProps } from "@/modules/account/components/molecules";

export interface WelcomeModalProps {
  onComplete?: () => void;
}

export type WelcomeIntroProps = LanguageSelectProps;

export interface WelcomeStepProps {
  draft: AccountDraft;
  setField: <K extends keyof AccountDraft>(
    key: K,
    value: AccountDraft[K],
  ) => void;
  samples?: { checked: boolean; onChange: (checked: boolean) => void };
}
