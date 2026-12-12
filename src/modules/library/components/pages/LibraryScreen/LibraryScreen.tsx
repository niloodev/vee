"use client";

import { ItemEditor } from "@/modules/library/components/organisms";

import { ItemDetailPage } from "../ItemDetailPage";
import { LibraryPage } from "../LibraryPage";
import type { LibraryPageProps } from "../LibraryPage/LibraryPage.types";
import { useLibraryScreen } from "./LibraryScreen.hook";

export function LibraryScreen(props: LibraryPageProps) {
  const { config } = props;
  const { openItem, editor, closeEditor } = useLibraryScreen(props);

  return (
    <div className="relative flex min-w-0 flex-1">
      <div inert={openItem !== undefined} className="flex min-w-0 flex-1">
        <LibraryPage {...props} />
      </div>
      {openItem && (
        <div className="absolute inset-0 z-10 flex bg-background">
          <ItemDetailPage key={openItem.id} config={config} item={openItem} />
        </div>
      )}
      {editor && (
        <ItemEditor
          domain={config.domain}
          item={editor.item}
          onClose={closeEditor}
        />
      )}
    </div>
  );
}
