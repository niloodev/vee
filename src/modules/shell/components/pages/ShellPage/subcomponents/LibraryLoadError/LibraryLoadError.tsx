import { itemErrors } from "@/core/controllers/items";
import { GridBackground, LoadError } from "@/shared/components/molecules";

import type { LibraryLoadErrorProps } from "./LibraryLoadError.types";

export function LibraryLoadError({ onRetry }: LibraryLoadErrorProps) {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden p-8 font-mono">
      <GridBackground />
      <LoadError
        message={itemErrors.itemsNotLoaded}
        hint="Your library was not changed. Close other copies of Vee and try again."
        onRetry={onRetry}
      />
    </main>
  );
}
