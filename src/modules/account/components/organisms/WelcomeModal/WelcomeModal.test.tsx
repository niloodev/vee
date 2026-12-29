import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { describe, expect, it, vi } from "vitest";

import type { IAccount } from "@/core/models/account";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { WelcomeModal } from "./WelcomeModal";

vi.mock("@/core/controllers/backup", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getBackupFolder: async () => ({ message: "", payload: null }),
  listBackups: async () => ({ message: "", payload: [] }),
}));

const RESTORE = "I already use Vee: restore a backup";

function Known({ account }: { account: IAccount }) {
  const { setAccount } = useApp();
  useEffect(() => setAccount(account), [account, setAccount]);
  return null;
}

describe("WelcomeModal", () => {
  it("lets who already uses Vee bring a backup on the first use", async () => {
    render(
      <AppStoreProvider>
        <WelcomeModal />
      </AppStoreProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: RESTORE }));

    expect(await screen.findByText("No backups here yet")).toBeVisible();
  });

  it("does not offer it when the setup is repeated", async () => {
    render(
      <AppStoreProvider>
        <Known account={{ username: "ez", displayName: "Ez" } as IAccount} />
        <WelcomeModal />
      </AppStoreProvider>,
    );

    expect(await screen.findByRole("button", { name: "Cancel" })).toBeVisible();
    expect(
      screen.queryByRole("button", { name: RESTORE }),
    ).not.toBeInTheDocument();
  });
});
