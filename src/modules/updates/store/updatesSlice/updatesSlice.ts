import type { StateCreator } from "zustand";

import type { AppStore } from "@/modules/shell/store/appSlice";

import type { UpdatesSlice } from "./updatesSlice.types";
import { updateOf } from "./updatesSlice.utils";

export const createUpdatesSlice: StateCreator<
  AppStore,
  [],
  [],
  UpdatesSlice
> = (set) => ({
  updates: { app: null, state: { status: "idle" }, isDialogOpen: false },
  setAppRelease: (app) =>
    set(({ updates }) => ({ updates: { ...updates, app } })),
  setUpdateState: (state) =>
    set(({ updates }) => ({
      updates: {
        ...updates,
        state,
        isDialogOpen: updates.isDialogOpen && updateOf(state) !== null,
      },
    })),
  setUpdateDialogOpen: (isDialogOpen) =>
    set(({ updates }) => ({ updates: { ...updates, isDialogOpen } })),
});
