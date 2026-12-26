import type { StateCreator } from "zustand";

import type { AppStore } from "@/modules/shell/store/appSlice";

import { defaultLibraryState, EMPTY_FILTERS } from "./librarySlice.constants";
import type { LibrarySlice } from "./librarySlice.types";

export const createLibrarySlice: StateCreator<
  AppStore,
  [],
  [],
  LibrarySlice
> = (set) => ({
  ...defaultLibraryState,
  browseLibrary: (change) =>
    set((state) => ({ library: { ...state.library, page: 1, ...change } })),
  resetLibrarySearch: () =>
    set((state) => ({
      library: {
        ...state.library,
        query: "",
        filters: EMPTY_FILTERS,
        page: 1,
      },
    })),
  setOutsideLinks: (outsideLinks) => set({ outsideLinks }),
  openItem: (openItemId) =>
    set((state) => ({ library: { ...state.library, openItemId } })),
  openEditor: (itemId) =>
    set((state) => ({ library: { ...state.library, editor: { itemId } } })),
  closeEditor: () =>
    set((state) => ({ library: { ...state.library, editor: null } })),
});
