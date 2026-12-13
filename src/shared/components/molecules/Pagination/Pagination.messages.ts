import { message } from "@/shared/i18n";

export const messages = {
  pagination: message("Pagination", "Paginação"),
  showing: message("Showing", "Mostrando"),
  of: (total: number) => message(`of ${total}`, `de ${total}`),
  itemsPerPage: message("Items per page", "Itens por página"),
  perPage: message("Per page", "Por página"),
  previous: message("Previous page", "Página anterior"),
  next: message("Next page", "Próxima página"),
  pageNumber: (page: number) => message(`Page ${page}`, `Página ${page}`),
  place: (page: number, count: number) =>
    message(`Page ${page} of ${count}`, `Página ${page} de ${count}`),
};
