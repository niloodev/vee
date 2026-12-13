import { message } from "@/shared/i18n";

export const accountErrors = {
  accountNotFound: message("Account not found", "Conta não encontrada"),
  accountNotValid: message("Invalid account data", "Dados da conta inválidos"),
  accountNotLoaded: message(
    "Could not load the account",
    "Não foi possível carregar a conta",
  ),
  accountNotSaved: message(
    "Could not save the account",
    "Não foi possível salvar a conta",
  ),
};
