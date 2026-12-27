"use client";

import { createContext, useContext, useState } from "react";
import { useStore } from "zustand";

import { createAppStore } from "./appSlice";
import type {
  AppStore,
  AppStoreApi,
  AppStoreProviderProps,
} from "./appSlice.types";

const AppStoreContext = createContext<AppStoreApi | undefined>(undefined);

export function AppStoreProvider({ children }: AppStoreProviderProps) {
  const [store] = useState<AppStoreApi>(() => createAppStore());

  return (
    <AppStoreContext.Provider value={store}>
      {children}
    </AppStoreContext.Provider>
  );
}

/** The store itself, for work that goes on after the render and needs the state of each moment. To show something, use `useApp`. */
export function useAppStore(): AppStoreApi {
  const store = useContext(AppStoreContext);
  if (!store)
    throw new Error(
      "useApp and useAppStore must be used within an AppStoreProvider",
    );
  return store;
}

export function useApp(): AppStore {
  return useStore(useAppStore());
}
