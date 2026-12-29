import type { StateCreator } from "zustand";

import type { AppStore } from "@/modules/shell/store/appSlice";

import type { BackupsSlice } from "./backupsSlice.types";

export const createBackupsSlice: StateCreator<
  AppStore,
  [],
  [],
  BackupsSlice
> = (set) => ({
  backups: { folder: null, isCopying: false, error: null },
  setBackups: (change) =>
    set(({ backups }) => ({ backups: { ...backups, ...change } })),
});
