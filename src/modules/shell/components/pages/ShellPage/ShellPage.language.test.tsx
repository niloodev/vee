import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { accountErrors, saveAccount } from "@/core/controllers/account";
import type { IAccount } from "@/core/models/account";
import { itemsSeed } from "@/core/models/items";
import {
  AccountGate,
  AccountModal,
} from "@/modules/account/components/organisms";
import { Notices } from "@/modules/shell/components/organisms";
import { LanguageProvider } from "@/modules/shell/providers";
import { AppStoreProvider, useApp } from "@/modules/shell/store/appSlice";

import { ShellPage } from "./ShellPage";

vi.mock("@/core/controllers/account", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  saveAccount: vi.fn(),
}));

const account: IAccount = {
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
  checkUpdates: true,
  language: "en",
};

function Load() {
  const { setAccount, setItems, openAccountModal, setReplayWelcome } = useApp();
  const load = () => {
    setAccount(account);
    setItems(itemsSeed.map((item, index) => ({ ...item, id: index + 1 })));
    openAccountModal();
  };
  return (
    <>
      <button onClick={load}>load</button>
      <button onClick={() => setReplayWelcome(true)}>replay</button>
      <button onClick={() => setAccount(null)}>first run</button>
    </>
  );
}

const click = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));
const closeSettings = () =>
  userEvent.click(
    screen.getAllByRole("button", { name: "Fechar" }).at(-1) as HTMLElement,
  );
const pick = (label: string, language: string) =>
  userEvent.selectOptions(
    screen.getByRole("combobox", { name: label }),
    language,
  );
const heading = (name: string) =>
  screen.getByRole("heading", { level: 1, name });

beforeEach(async () => {
  vi.mocked(saveAccount)
    .mockReset()
    .mockImplementation(async (data) => ({ message: "", payload: data }));
  render(
    <AppStoreProvider>
      <LanguageProvider>
        <Load />
        <AccountGate>
          <ShellPage />
          <AccountModal />
          <Notices />
        </AccountGate>
      </LanguageProvider>
    </AppStoreProvider>,
  );
  await click("load");
});

describe("language of the interface", () => {
  it("changes every text right away and keeps it after saving", async () => {
    await pick("Language", "pt-BR");

    expect(heading("A biblioteca")).toBeInTheDocument();
    expect(screen.getByText("Horas neste mês")).toBeInTheDocument();

    await click("Salvar");
    expect(await screen.findAllByText("Configurações salvas")).not.toHaveLength(
      0,
    );
    expect(saveAccount).toHaveBeenCalledWith(
      expect.objectContaining({ language: "pt-BR" }),
    );
    await closeSettings();
    expect(heading("A biblioteca")).toBeInTheDocument();
  });

  it("goes back when the change is discarded", async () => {
    await pick("Language", "pt-BR");

    await click("Cancelar");
    await click("Descartar");

    expect(heading("The library")).toBeInTheDocument();
  });

  it("explains a failed save in the language picked, which can still be discarded", async () => {
    vi.mocked(saveAccount).mockResolvedValue({
      error: accountErrors.accountNotSaved,
    });
    await pick("Language", "pt-BR");

    await click("Salvar");
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível salvar a conta",
    );

    await click("Cancelar");
    await click("Descartar");
    expect(heading("The library")).toBeInTheDocument();
  });

  it("names the dialog in the current language", async () => {
    await pick("Language", "pt-BR");

    expect(
      screen.getByRole("dialog", { name: "Configurações" }),
    ).toBeInTheDocument();
  });

  it("does not suggest a genre that is already there in the other language", async () => {
    await pick("Language", "pt-BR");
    await click("Salvar");
    await screen.findAllByText("Configurações salvas");
    await closeSettings();
    await click("Novo título");
    expect(
      screen.getByRole("button", { name: "Adicionar Ficção científica" }),
    ).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Gêneros"), "sci-fi{Enter}");

    expect(
      screen.queryByRole("button", { name: "Adicionar Ficção científica" }),
    ).not.toBeInTheDocument();
  });

  it("stores the language picked on the first run", async () => {
    await click("first run");
    await pick("Language", "pt-BR");
    await click("Começar");
    await userEvent.type(screen.getByLabelText("Nome de exibição"), "Novo");
    await userEvent.type(screen.getByLabelText("Nome de usuário"), "novo");
    await click("Avançar");
    await click("Agora não, entrar");

    expect(saveAccount).toHaveBeenCalledWith(
      expect.objectContaining({ username: "novo", language: "pt-BR" }),
    );
    expect(await screen.findByText("A biblioteca")).toBeInTheDocument();
  });

  it("goes back when a replay of the welcome setup is canceled", async () => {
    await click("replay");
    await pick("Language", "pt-BR");

    await click("Cancelar");

    expect(heading("The library")).toBeInTheDocument();
  });
});
