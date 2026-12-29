import type { AccountDraft } from "@/modules/account/account.types";
import type { LanguageSelectProps } from "@/modules/account/components/molecules";
import type { IconName } from "@/shared/components/atoms";
import type { Message } from "@/shared/i18n";

export interface WelcomeModalProps {
  onComplete?: () => void;
}

export interface WelcomeIntroProps extends LanguageSelectProps {
  /** Only on the first use: there is nothing yet to be replaced. */
  onRestore?: () => void;
}

export interface WelcomeStepProps {
  draft: AccountDraft;
  setField: <K extends keyof AccountDraft>(
    key: K,
    value: AccountDraft[K],
  ) => void;
  samples?: { checked: boolean; onChange: (checked: boolean) => void };
}

export interface FeatureItem {
  icon: IconName;
  text: Message;
}
