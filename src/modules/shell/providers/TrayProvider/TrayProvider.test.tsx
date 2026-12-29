import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { setTray } from "@/core/controllers/tray";
import { accountSchema } from "@/core/models/account";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { TrayProvider } from "./TrayProvider";

vi.mock("@/core/controllers/tray", () => ({ setTray: vi.fn() }));

const account = accountSchema.parse({
  username: "ez",
  displayName: "Ez",
  avatar: "",
});

function Load({ staysOpen }: { staysOpen: boolean }) {
  const { setAccount } = useApp();
  return (
    <button onClick={() => setAccount({ ...account, staysOpen })}>load</button>
  );
}

const show = (staysOpen: boolean) =>
  render(
    <AppStoreProvider>
      <TrayProvider>
        <Load staysOpen={staysOpen} />
      </TrayProvider>
    </AppStoreProvider>,
  );

beforeEach(() => {
  vi.mocked(setTray)
    .mockReset()
    .mockResolvedValue({ message: "", payload: null });
});

describe("TrayProvider", () => {
  it("lets the window close until there is an account", () => {
    show(true);
    expect(setTray).toHaveBeenLastCalledWith({
      staysOpen: false,
      openLabel: "Open Vee",
      quitLabel: "Quit",
    });
  });

  it.each([true, false])("follows the choice %s", async (staysOpen) => {
    show(staysOpen);
    await userEvent.click(screen.getByRole("button", { name: "load" }));

    expect(setTray).toHaveBeenLastCalledWith(
      expect.objectContaining({ staysOpen }),
    );
  });
});
