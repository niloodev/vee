import { fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { accountSchema } from "@/core/models/account";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";
import { applyAccent } from "@/shared/utils";

import { ThemeProvider } from "./ThemeProvider";

const account = accountSchema.parse({
  username: "ez",
  displayName: "Ez",
  avatar: "",
  mediaColor: "#aa55ff",
  gamesColor: "",
});

function Library({ onShown }: { onShown: (color: string) => void }) {
  useEffect(() => {
    onShown(document.documentElement.style.getPropertyValue("--vee-media"));
  }, [onShown]);
  return null;
}

function Screen({ onShown }: { onShown: (color: string) => void }) {
  const { account: loaded, setAccount } = useApp();
  return loaded.data ? (
    <Library onShown={onShown} />
  ) : (
    <button onClick={() => setAccount(account)}>load</button>
  );
}

afterEach(() => applyAccent("media", ""));

describe("ThemeProvider", () => {
  it("has the colors of the account in place when the library shows up", () => {
    const onShown = vi.fn();
    render(
      <AppStoreProvider>
        <ThemeProvider>
          <Screen onShown={onShown} />
        </ThemeProvider>
      </AppStoreProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "load" }));

    expect(onShown).toHaveBeenCalledWith("#aa55ff");
  });
});
