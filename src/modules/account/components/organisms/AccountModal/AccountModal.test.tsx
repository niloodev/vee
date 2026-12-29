import { toast } from "@niloodev/frog-ui";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { accountErrors, saveAccount } from "@/core/controllers/account";
import { checkKey, coverErrors } from "@/core/controllers/covers";
import { Notices } from "@/modules/shell/components/organisms";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { AccountModal } from "./AccountModal";

vi.mock("@/core/controllers/account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveAccount: vi.fn(),
}));

vi.mock("@/core/controllers/covers", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  checkKey: vi.fn(),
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
      tmdbToken: "",
      steamGridDbKey: "",
      language: "",
      checkUpdates: true,
      staysOpen: true,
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
  toast.dismiss();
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

  it("saves whether Vee stays open", async () => {
    vi.mocked(saveAccount).mockImplementation(async (data) => ({
      message: "",
      payload: data,
    }));
    renderModal();

    await userEvent.click(
      screen.getByRole("switch", { name: "Stay open when I close the window" }),
    );
    await save();

    expect(saveAccount).toHaveBeenCalledWith(
      expect.objectContaining({ staysOpen: false }),
    );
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

describe("AccountModal cover keys", () => {
  const button = (name: string) => screen.getByRole("button", { name });
  const paste = async (key: string) => {
    await userEvent.click(button("Add a key: TMDB"));
    fireEvent.paste(await screen.findByLabelText("Key"), {
      clipboardData: { getData: () => key },
    });
  };

  it("saves a key that works right away, without the rest of the form", async () => {
    vi.mocked(checkKey).mockResolvedValue({ message: "", payload: null });
    vi.mocked(saveAccount).mockImplementation(async (data) => ({
      message: "",
      payload: data,
    }));
    renderModal();
    await userEvent.type(screen.getByLabelText("Display name"), "!");
    await userEvent.click(screen.getByRole("tab", { name: "Integrations" }));
    await paste("Bearer eyJa.long.token");

    expect(await screen.findByText("Key saved")).toBeVisible();
    expect(checkKey).toHaveBeenCalledWith("tmdb", "eyJa.long.token");
    expect(vi.mocked(saveAccount).mock.calls[0][0]).toMatchObject({
      tmdbToken: "eyJa.long.token",
      displayName: "Ez",
    });

    await save();
    expect(vi.mocked(saveAccount).mock.calls[1][0]).toMatchObject({
      tmdbToken: "eyJa.long.token",
      displayName: "Ez!",
    });

    await userEvent.click(button("Remove the key: TMDB"));
    expect(vi.mocked(saveAccount).mock.calls[2][0]).toMatchObject({
      tmdbToken: "",
    });
    expect(button("Add a key: TMDB")).toHaveFocus();

    await userEvent.click(await screen.findByRole("button", { name: "Undo" }));
    expect(vi.mocked(saveAccount).mock.calls[3][0]).toMatchObject({
      tmdbToken: "eyJa.long.token",
    });
  });

  it("keeps the guide open, and saves nothing, when the key is refused", async () => {
    vi.mocked(checkKey).mockResolvedValue({ error: coverErrors.keyRefused });
    renderModal();
    await userEvent.click(screen.getByRole("tab", { name: "Integrations" }));
    await paste("wrong");

    expect(await screen.findByText(coverErrors.keyRefused.en)).toBeVisible();
    expect(saveAccount).not.toHaveBeenCalled();
  });

  it("keeps the guide open when the key could not be saved", async () => {
    vi.mocked(checkKey).mockResolvedValue({ message: "", payload: null });
    vi.mocked(saveAccount).mockResolvedValue({
      error: accountErrors.accountNotSaved,
    });
    renderModal();
    await userEvent.click(screen.getByRole("tab", { name: "Integrations" }));
    await paste("eyJa.long.token");

    expect(
      await screen.findByText(accountErrors.accountNotSaved.en),
    ).toBeVisible();
    expect(screen.getByLabelText("Key")).toBeVisible();
    expect(screen.getAllByText("No key")).toHaveLength(2);
  });
});
