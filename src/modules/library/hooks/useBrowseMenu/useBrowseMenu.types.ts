import type { LibraryConfig } from "@/modules/library/library.types";

export interface UseBrowseMenuProps {
  config: LibraryConfig;
  isSearching: boolean;
  onAdd: () => void;
  onClear: () => void;
}
