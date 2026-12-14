import { fieldMessages } from "@/modules/library/library.messages";
import { message } from "@/shared/i18n";

export const messages = {
  addGame: message("Add game", "Novo jogo"),
  addTitle: message("Add title", "Novo título"),
  editGame: message("Edit game", "Editar jogo"),
  editTitle: message("Edit title", "Editar título"),
  discardDialog: message("Discard changes", "Descartar mudanças"),
  ...fieldMessages,
  cancel: message("Cancel", "Cancelar"),
  save: message("Save", "Salvar"),
  add: message("Add", "Adicionar"),
  cover: message("Cover", "Capa"),
  banner: message("Wide cover", "Capa horizontal"),
  bannerHint: message(
    "For the featured cards. Without it, they use the cover.",
    "Para os destaques. Sem ela, eles usam a capa.",
  ),
  color: message("Game color", "Cor do jogo"),
  colorHint: message(
    "A subtle border around the game",
    "Uma borda sutil em volta do jogo",
  ),
  programIcon: message("Icon from program", "Ícone do programa"),
  noProgramIcon: message(
    "This program has no icon",
    "Este programa não tem ícone",
  ),
  icon: message("Icon", "Ícone"),
  title: message("Title", "Título"),
  titleRequired: message("Give it a title to save", "Dê um título para salvar"),
  gameExample: message("e.g. Hollow Knight", "ex.: Hollow Knight"),
  titleExample: message("e.g. The Expanse", "ex.: The Expanse"),
  year: message("Year", "Ano"),
  synopsis: message("Synopsis", "Sinopse"),
  description: message("Description", "Descrição"),
  about: message("What's it about?", "Sobre o que é?"),
  notes: message("Notes", "Anotações"),
  privateNotes: message("Private notes", "Só para você"),
  discard: message("Discard", "Descartar"),
  keepEditing: message("Keep editing", "Continuar editando"),
  question: message(
    "Your changes were not saved. Discard them?",
    "Suas mudanças não foram salvas. Descartar?",
  ),
};
