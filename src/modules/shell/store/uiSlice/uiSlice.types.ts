import type { LanguagePreference } from "@/shared/i18n";

export interface UiState {
  ui: {
    accountModalOpen: boolean;
    /** The tab Settings opens in, or null for the first one. */
    accountTab: string | null;
    replayWelcome: boolean;
    previewLanguage: LanguagePreference | null;
  };
}

export interface UiActions {
  openAccountModal: () => void;
  openAccountTab: (tab: string) => void;
  closeAccountModal: () => void;
  setPreviewLanguage: (language: LanguagePreference | null) => void;
  setReplayWelcome: (value: boolean) => void;
}

export type UiSlice = UiState & UiActions;
