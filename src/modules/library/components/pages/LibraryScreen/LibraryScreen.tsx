"use client";

import {
  ItemEditor,
  LaunchDialog,
} from "@/modules/library/components/organisms";
import { useLaunchGame } from "@/modules/library/hooks";

import { ItemDetailPage } from "../ItemDetailPage";
import { LibraryPage } from "../LibraryPage";
import type { LibraryScreenProps } from "./LibraryScreen.types";
import { useLibraryScreen } from "./LibraryScreen.hook";

export function LibraryScreen(props: LibraryScreenProps) {
  const { config } = props;
  const { openItem, editor, closeEditor } = useLibraryScreen(props);
  const { prompt, launch, confirm, closePrompt } = useLaunchGame();

  return (
    <div className="relative flex min-w-0 flex-1">
      <div inert={openItem !== undefined} className="flex min-w-0 flex-1">
        <LibraryPage {...props} onLaunch={launch} />
      </div>
      {openItem && (
        <div className="absolute inset-0 z-10 flex bg-background">
          <ItemDetailPage
            key={openItem.id}
            config={config}
            item={openItem}
            onLaunch={launch}
          />
        </div>
      )}
      {prompt && (
        <LaunchDialog
          prompt={prompt}
          onConfirm={confirm}
          onClose={closePrompt}
        />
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
