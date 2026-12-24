import type { LibraryPageProps } from "../LibraryPage/LibraryPage.types";

export type LibraryScreenProps = Omit<LibraryPageProps, "onLaunch" | "menuOf">;
