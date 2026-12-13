import { GridBackground } from "@niloodev/frog-ui";

import { itemErrors } from "@/core/controllers/items";
import { LoadError } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./LibraryLoadError.messages";
import type { LibraryLoadErrorProps } from "./LibraryLoadError.types";

export function LibraryLoadError({ onRetry }: LibraryLoadErrorProps) {
  const t = useText();

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden p-8 font-mono">
      <GridBackground interactive fade />
      <LoadError
        message={t(itemErrors.itemsNotLoaded)}
        hint={t(messages.hint)}
        onRetry={onRetry}
      />
    </main>
  );
}
