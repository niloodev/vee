import { act, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AppStoreProvider, useAppStore } from "@/modules/shell/store/appSlice";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";

const open = () => {
  let store: AppStoreApi;
  function Take() {
    store = useAppStore();
    return null;
  }
  render(
    <AppStoreProvider>
      <Take />
    </AppStoreProvider>,
  );
  return store!;
};

describe("showDomain", () => {
  it("goes to the first tab of the other domain", () => {
    const store = open();
    act(() => store.getState().setActiveTab("somewhere"));
    act(() => store.getState().showDomain("games"));

    expect(store.getState().nav).toMatchObject({
      activeModuleId: "games",
      activeTabId: "library",
    });
  });

  it("leaves the tab alone when the domain is already on screen", () => {
    const store = open();
    act(() => store.getState().setActiveTab("somewhere"));
    act(() => store.getState().showDomain("media"));

    expect(store.getState().nav.activeTabId).toBe("somewhere");
  });
});
