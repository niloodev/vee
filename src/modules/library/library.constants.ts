import { MAX_RATING, RATING_STEP } from "@/core/models/items";
import type {
  LibrarySort,
  LibraryView,
} from "@/modules/library/store/librarySlice";
import type { IconName } from "@/shared/components/atoms";
import { message } from "@/shared/i18n";
import type { Message } from "@/shared/i18n";

export const MAX_FEATURED = 12;

/** Every rating there is, from the best one to none. */
export const RATINGS = Array.from(
  { length: MAX_RATING / RATING_STEP + 1 },
  (_, index) => MAX_RATING - index * RATING_STEP,
);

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
