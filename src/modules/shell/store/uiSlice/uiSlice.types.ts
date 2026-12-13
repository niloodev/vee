import type { LanguagePreference } from "@/shared/i18n";

export interface UiState {
  ui: {
    accountModalOpen: boolean;
    replayWelcome: boolean;
    previewLanguage: LanguagePreference | null;
  };
}

export interface UiActions {
  openAccountModal: () => void;
  closeAccountModal: () => void;
  setPreviewLanguage: (language: LanguagePreference | null) => void;
  setReplayWelcome: (value: boolean) => void;
}

export type UiSlice = UiState & UiActions;
