import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { accountErrors, saveAccount } from "@/core/controllers/account";
import { Notices } from "@/modules/shell/components/organisms";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { AccountModal } from "./AccountModal";

vi.mock("@/core/controllers/account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveAccount: vi.fn(),
}));

function OpenModal() {
  const { setAccount, openAccountModal } = useApp();

  useEffect(() => {
    setAccount({
      username: "ez",
      displayName: "Ez",
      avatar: "",
      mediaColor: "",
      gamesColor: "",
      mcpEnabled: false,
      mcpKey: "",
      emulator: "",
      emulatorArgs: "",
      tmdbToken: "",
      steamGridDbKey: "",
      language: "",
      checkUpdates: true,
    });
    openAccountModal();
  }, [setAccount, openAccountModal]);

  return null;
}

const renderModal = () =>
  render(
    <AppStoreProvider>
      <OpenModal />
      <AccountModal />
      <Notices />
    </AppStoreProvider>,
  );

const save = () =>
  userEvent.click(screen.getByRole("button", { name: "Save" }));

beforeEach(() => {
  vi.mocked(saveAccount).mockReset();
});

describe("AccountModal notices", () => {
  it("announces a successful save as a status", async () => {
    vi.mocked(saveAccount).mockImplementation(async (data) => ({
      message: "",
      payload: data,
    }));
    renderModal();

    await save();

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Settings saved",
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("announces a failed save as an error", async () => {
    vi.mocked(saveAccount).mockResolvedValue({
      error: accountErrors.accountNotSaved,
    });
    renderModal();

    await save();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      accountErrors.accountNotSaved.en,
    );
  });
});

describe("AccountModal changes", () => {
  const name = () => screen.getByLabelText("Display name");
  const footerButton = () =>
    screen.getAllByRole("button", { name: /^(Cancel|Close)$/ }).at(-1);

  it("closes at once when nothing changed", async () => {
    renderModal();

    expect(footerButton()).toHaveTextContent("Close");
    await userEvent.click(footerButton() as HTMLElement);

    expect(document.querySelector("dialog[open]")).toBeNull();
  });

  it("asks before discarding what was changed", async () => {
    renderModal();
    await userEvent.type(name(), "!");

    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(name()).toHaveValue("Ez!");

    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(document.querySelector("dialog[open]")).toBeNull();
    expect(saveAccount).not.toHaveBeenCalled();
  });

  it("offers Cancel only while there is something to discard", async () => {
    vi.mocked(saveAccount).mockImplementation(async (data) => ({
      message: "",
      payload: data,
    }));
    renderModal();

    await userEvent.type(name(), "!");
    expect(footerButton()).toHaveTextContent("Cancel");

    await save();
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Settings saved",
    );
    expect(footerButton()).toHaveTextContent("Close");
  });

  it("switches sections with the tabs", async () => {
    renderModal();

    await userEvent.click(await screen.findByRole("tab", { name: /Data/ }));

    expect(screen.getByRole("tab", { name: /Data/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("button", { name: /Clear/ })).toBeInTheDocument();
  });
});
