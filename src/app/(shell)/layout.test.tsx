import { act, render, screen } from "@testing-library/react";
import { toast } from "@niloodev/frog-ui";
import { describe, expect, it, vi } from "vitest";

import { AppStoreProvider } from "@/modules/shell/store/appSlice";

import ShellLayout from "./layout";

vi.mock("@/modules/shell/components/organisms", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  BootGate: ({ children }: { children: React.ReactNode }) => children,
}));

describe("ShellLayout", () => {
  it("shows the notices in the welcome setup too, where the accounts can be connected", async () => {
    render(
      <AppStoreProvider>
        <ShellLayout>the app</ShellLayout>
      </AppStoreProvider>,
    );
    expect(screen.queryByText("the app")).not.toBeInTheDocument();

    act(() => void toast({ title: "Steam did not answer", tone: "danger" }));

    expect(await screen.findByText("Steam did not answer")).toBeVisible();
  });
});
