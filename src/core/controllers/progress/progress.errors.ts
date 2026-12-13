import { message } from "@/shared/i18n";

export const progressErrors = {
  progressNotLoaded: message(
    "Could not load the progress history",
    "Não foi possível carregar o histórico de progresso",
  ),
  progressNotValid: message(
    "Invalid progress data",
    "Dados de progresso inválidos",
  ),
  progressNotSaved: message(
    "Could not save this step in the progress history",
    "Não foi possível salvar este passo no histórico",
  ),
  progressNotCleared: message(
    "Could not clear the progress history",
    "Não foi possível limpar o histórico de progresso",
  ),
};
