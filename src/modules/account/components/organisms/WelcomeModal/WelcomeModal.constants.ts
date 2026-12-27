import type { AccountDraft } from "@/modules/account/account.types";

import { messages } from "./WelcomeModal.messages";
import type { FeatureItem } from "./WelcomeModal.types";

export const STEPS = [
  messages.stepLanguage,
  messages.stepProfile,
  messages.stepAccounts,
];
export const STEP_COUNT = STEPS.length;
export const ACCOUNTS_STEP = STEP_COUNT - 1;

export const DEFAULT_DRAFT: AccountDraft = {
  username: "",
  displayName: "",
  avatar: "",
  language: "",
};

export const FEATURES: FeatureItem[] = [
  { icon: "settings", text: messages.name },
  { icon: "terminal", text: messages.local },
];
