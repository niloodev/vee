import type { LibraryConfig } from "@/modules/library/library.types";

export interface LibraryToolbarProps {
  config: LibraryConfig;
  genres: string[];
  onAdd: () => void;
}
