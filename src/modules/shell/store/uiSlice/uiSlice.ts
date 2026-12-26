import type { StateCreator } from "zustand";

import type { AppStore } from "@/modules/shell/store/appSlice";

import type { UiSlice } from "./uiSlice.types";

export const createUiSlice: StateCreator<AppStore, [], [], UiSlice> = (
  set,
) => ({
  ui: {
    accountModalOpen: false,
    accountTab: null,
    replayWelcome: false,
    previewLanguage: null,
  },
  openAccountModal: () =>
    set((state) => ({
      ui: { ...state.ui, accountModalOpen: true, accountTab: null },
    })),
  openAccountTab: (accountTab) =>
    set((state) => ({
      ui: { ...state.ui, accountModalOpen: true, accountTab },
    })),
  closeAccountModal: () =>
    set((state) => ({ ui: { ...state.ui, accountModalOpen: false } })),
  setPreviewLanguage: (previewLanguage) =>
    set((state) => ({ ui: { ...state.ui, previewLanguage } })),
  setReplayWelcome: (value) =>
    set((state) => ({ ui: { ...state.ui, replayWelcome: value } })),
});
