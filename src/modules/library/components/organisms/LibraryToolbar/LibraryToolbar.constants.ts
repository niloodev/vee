import type { LibrarySort } from "@/modules/library/store/librarySlice";
import type { Message } from "@/shared/i18n";

import { messages } from "./LibraryToolbar.messages";

export const SORT_OPTIONS: { value: LibrarySort; label: Message }[] = [
  { value: "recent", label: messages.recent },
  { value: "rating", label: messages.rating },
  { value: "year", label: messages.year },
  { value: "title", label: messages.title },
];
