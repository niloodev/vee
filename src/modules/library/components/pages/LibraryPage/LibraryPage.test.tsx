import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { itemsSeed } from "@/core/models/items";
import type { LibraryConfig } from "@/modules/library/library.types";
import { EMPTY_FILTERS } from "@/modules/library/store/librarySlice";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import { message, untranslated } from "@/shared/i18n";

import { useLibraryPage } from "./LibraryPage.hook";

const text = untranslated("");

const config: LibraryConfig = {
  domain: "media",
  label: untranslated("Media"),
  noun: { one: untranslated("title"), many: untranslated("titles") },
  searchLabel: text,
  addLabel: text,
  gridTitle: text,
  emptyLabel: text,
  emptyHint: text,
  types: [],
  tabs: {
    library: {
      heading: text,
      subtitle: message("Everything you follow", "Tudo o que você acompanha"),
      matches: () => true,
    },
  },
  buildDashboard: () => ({ stats: [] }),
  toCards: () => [],
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <AppStoreProvider>{children}</AppStoreProvider>
);

const renderPage = () =>
  renderHook(
    () => ({
      page: useLibraryPage({
        config,
        activeTabId: "library",
        menuOf: () => null,
        onLaunch: vi.fn(),
      }),
      app: useApp(),
    }),
    { wrapper },
  );

const media = itemsSeed.filter((item) => item.domain === "media");

describe("useLibraryPage subtitle", () => {
  it("counts the titles of the tab", () => {
    const { result } = renderPage();
    act(() => result.current.app.setItems(itemsSeed));

    expect(result.current.page.subtitle).toBe(
      `Everything you follow · ${media.length} titles`,
    );
  });

  it("counts results while searching", () => {
    const { result } = renderPage();
    act(() => result.current.app.setItems(itemsSeed));

    act(() => result.current.app.browseLibrary({ query: "no such title" }));

    expect(result.current.page.subtitle).toBe("0 results");
  });

  it("counts results while filtering, even without a search", () => {
    const { result } = renderPage();
    act(() => result.current.app.setItems(itemsSeed));

    act(() =>
      result.current.app.browseLibrary({
        filters: { ...EMPTY_FILTERS, minRating: 6 },
      }),
    );

    expect(result.current.page.subtitle).toBe("0 results");
  });
});
