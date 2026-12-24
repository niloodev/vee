import type {
  LibrarySort,
  LibraryView,
} from "@/modules/library/store/librarySlice";
import type { IconName } from "@/shared/components/atoms";
import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const MAX_FEATURED = 12;

export const SORT_OPTIONS: { value: LibrarySort; label: Message }[] = [
  { value: "recent", label: message("Recently added", "Mais recentes") },
  { value: "rating", label: message("Rating", "Nota") },
  { value: "year", label: message("Year", "Ano") },
  { value: "title", label: message("A to Z", "A a Z") },
];

export const VIEW_OPTIONS: {
  value: LibraryView;
  label: Message;
  icon: IconName;
}[] = [
  { value: "grid", label: message("Grid view", "Ver em grade"), icon: "grid" },
  { value: "list", label: message("List view", "Ver em lista"), icon: "list" },
];
