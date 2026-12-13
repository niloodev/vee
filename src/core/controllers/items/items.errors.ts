import { message } from "@/shared/i18n";

export const itemErrors = {
  itemsNotLoaded: message(
    "Could not load the items",
    "Não foi possível carregar os itens",
  ),
  itemNotFound: message("Item not found", "Item não encontrado"),
  itemNotValid: message("Invalid item data", "Dados do item inválidos"),
  itemNotSaved: message(
    "Could not save the item",
    "Não foi possível salvar o item",
  ),
  itemNotDeleted: message(
    "Could not delete the item",
    "Não foi possível excluir o item",
  ),
  itemsNotCleared: message(
    "Could not clear the library",
    "Não foi possível limpar a biblioteca",
  ),
};
