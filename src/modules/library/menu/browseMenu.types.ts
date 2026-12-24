import type {
  LibrarySort,
  LibraryView,
} from "@/modules/library/store/librarySlice";

export interface BrowseMenuProps {
  label: string;
  addLabel: string;
  view: LibraryView;
  sort: LibrarySort;
  isSearching: boolean;
  onAdd: () => void;
  onView: (view: LibraryView) => void;
  onSort: (sort: LibrarySort) => void;
  onClear: () => void;
  onSettings: () => void;
}
