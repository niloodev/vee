import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { accountSchema } from "@/core/models/account";
import {
  BOOT_EXIT_MS,
  BOOT_HOLD_MS,
  BOOT_LINES,
  BOOT_START_DELAY_MS,
  BOOT_STEP_MS,
} from "@/modules/shell/components/organisms/BootScreen/BootScreen.constants";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { BootGate } from "./BootGate";
import { BOOT_WAIT_MS } from "./BootGate.constants";

const ez = accountSchema.parse({
  username: "ez",
  displayName: "Ez",
  avatar: "",
  mediaColor: "",
  gamesColor: "",
});
const WHOLE_BOOT_MS =
  BOOT_START_DELAY_MS + BOOT_LINES.length * BOOT_STEP_MS + BOOT_HOLD_MS;

function Controls() {
  const { setAccount, setAccountStatus, setItems, setItemsStatus } = useApp();
  const load = (account: typeof ez | null) => () => {
    setAccount(account);
    setItems([]);
  };
  const fail = () => {
    setAccountStatus("error");
    setItemsStatus("error");
  };
  const loadAgain = () => {
    setItemsStatus("loading");
    setAccount(null);
  };
  return (
    <>
      <button onClick={load(ez)}>load</button>
      <button onClick={load(null)}>load without account</button>
      <button onClick={() => setAccount(ez)}>load only the account</button>
      <button onClick={() => setAccount(null)}>find no account</button>
      <button onClick={() => setItems([])}>load only the items</button>
      <button onClick={fail}>fail</button>
      <button onClick={loadAgain}>lose the account</button>
    </>
  );
}

const tree = (
  <AppStoreProvider>
    <Controls />
    <BootGate>
      <p>library</p>
    </BootGate>
  </AppStoreProvider>
);

const advance = async (ms: number) => {
  for (let left = ms; left > 0; left -= BOOT_STEP_MS)
    await act(async () => {
      vi.advanceTimersByTime(Math.min(left, BOOT_STEP_MS));
    });
};
const press = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
const boot = () => screen.queryByRole("progressbar", { name: "Opening Vee" });
const library = () => screen.queryByText("library");

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("BootGate", () => {
  it("opens straight into the app when there is an account", async () => {
    render(tree);
    expect(boot()).toBeNull();
    expect(library()).toBeNull();

    press("load");
    expect(library()).toBeVisible();
    expect(boot()).toBeNull();

    await advance(BOOT_WAIT_MS * 2);
    expect(boot()).toBeNull();
  });

  it("waits for the titles, not only for the account", async () => {
    render(tree);
    press("load only the account");
    expect(library()).toBeNull();
    expect(boot()).toBeNull();

    press("load only the items");
    expect(library()).toBeVisible();
    expect(boot()).toBeNull();
  });

  it("has no start up screen in the page that is exported", () => {
    const html = renderToString(tree);

    expect(html).not.toContain("progressbar");
    expect(html).toContain("bg-background");
    expect(html).toContain("data-tauri-drag-region");
  });

  it("plays the whole start up screen on the first use", async () => {
    render(tree);
    press("load without account");
    expect(boot()).toBeInTheDocument();

    await advance(WHOLE_BOOT_MS - BOOT_HOLD_MS - BOOT_STEP_MS);
    expect(library()).toBeNull();

    await advance(BOOT_HOLD_MS + BOOT_STEP_MS);
    expect(library()).toBeInTheDocument();
    await advance(BOOT_EXIT_MS);
    expect(boot()).toBeNull();
  });

  it("shows the start up screen only after a while, and leaves as soon as the data is ready", async () => {
    render(tree);
    await advance(BOOT_WAIT_MS - 1);
    expect(boot()).toBeNull();
    await advance(1);
    expect(boot()).toBeInTheDocument();

    press("load");
    expect(library()).toBeInTheDocument();
    await advance(BOOT_EXIT_MS);
    expect(boot()).toBeNull();
  });

  it("goes on with the same screen when a slow first use has no account", async () => {
    render(tree);
    await advance(BOOT_WAIT_MS + BOOT_START_DELAY_MS + BOOT_STEP_MS);
    const before = boot();
    const shown = Number(before?.getAttribute("aria-valuenow"));
    expect(shown).toBeGreaterThan(0);

    press("load without account");
    expect(boot()).toBe(before);
    expect(Number(before?.getAttribute("aria-valuenow"))).toBe(shown);
    expect(library()).toBeNull();

    await advance(WHOLE_BOOT_MS + BOOT_EXIT_MS);
    expect(library()).toBeVisible();
    expect(boot()).toBeNull();
  });

  it("plays the whole screen when the missing account is the last thing to load", async () => {
    render(tree);
    await advance(BOOT_WAIT_MS);
    press("load only the items");
    press("find no account");

    await advance(BOOT_EXIT_MS);
    expect(library()).toBeNull();
    expect(boot()).toBeInTheDocument();

    await advance(WHOLE_BOOT_MS);
    expect(library()).toBeVisible();
    expect(boot()).toBeNull();
  });

  it("leaves for the error when it comes with the screen already up", async () => {
    render(tree);
    await advance(BOOT_WAIT_MS);
    press("fail");

    expect(library()).toBeInTheDocument();
    await advance(BOOT_EXIT_MS);
    expect(boot()).toBeNull();
  });

  it("goes straight to the error when the database does not open", () => {
    render(tree);
    press("fail");

    expect(library()).toBeVisible();
    expect(boot()).toBeNull();
  });

  it("stays open when the data loads again or the account goes away", () => {
    render(tree);
    press("load");
    press("lose the account");

    expect(library()).toBeVisible();
    expect(boot()).toBeNull();
  });
});
