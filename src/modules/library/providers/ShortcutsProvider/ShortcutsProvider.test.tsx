import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { IItem } from "@/core/models/items";
import { itemsSeed } from "@/core/models/items";
import {
  showWindow,
  syncShortcuts,
  watchPlayRequests,
} from "@/modules/library/services";
import { AppStoreProvider, useAppStore } from "@/modules/shell/store/appSlice";
import type { AppStoreApi } from "@/modules/shell/store/appSlice";

import { ShortcutsProvider } from "./ShortcutsProvider";

vi.mock("@/modules/library/services", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  showWindow: vi.fn(),
  syncShortcuts: vi.fn(),
  watchPlayRequests: vi.fn(),
}));

const show = () => {
  let store: AppStoreApi;
  function Take() {
    store = useAppStore();
    return null;
  }
  render(
    <AppStoreProvider>
      <ShortcutsProvider>
        <Take />
      </ShortcutsProvider>
    </AppStoreProvider>,
  );
  return store!;
};

beforeEach(() => {
  vi.mocked(syncShortcuts).mockReset().mockResolvedValue();
  vi.mocked(watchPlayRequests)
    .mockReset()
    .mockReturnValue(() => {});
  vi.mocked(showWindow).mockReset();
});

describe("ShortcutsProvider", () => {
  it("looks at every shortcut once, and then at what changed", () => {
    const store = show();
    expect(syncShortcuts).not.toHaveBeenCalled();

    const first: IItem[] = itemsSeed.slice(0, 1);
    const second: IItem[] = itemsSeed.slice(0, 2);
    act(() => store.getState().setItems(first));
    act(() => store.getState().setItems(second));

    expect(vi.mocked(syncShortcuts).mock.calls).toEqual([
      [first, null],
      [second, first],
    ]);
    expect(watchPlayRequests).not.toHaveBeenCalled();
  });

  it("brings the window when a shortcut asks for a game and the library did not open", () => {
    const store = show();
    act(() =>
      store.setState(({ items }) => ({ items: { ...items, status: "error" } })),
    );

    vi.mocked(watchPlayRequests).mock.lastCall?.[0]("one");
    expect(showWindow).toHaveBeenCalledOnce();
    expect(syncShortcuts).not.toHaveBeenCalled();
  });
});
