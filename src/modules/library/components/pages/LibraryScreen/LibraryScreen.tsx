"use client";

import {
  DeleteDialog,
  ItemEditor,
  LaunchDialog,
  ShortcutDialog,
} from "@/modules/library/components/organisms";
import { useItemMenus, useLaunchGame } from "@/modules/library/hooks";

import { ItemDetailPage } from "../ItemDetailPage";
import { LibraryPage } from "../LibraryPage";
import type { LibraryScreenProps } from "./LibraryScreen.types";
import { useLibraryScreen } from "./LibraryScreen.hook";

export function LibraryScreen(props: LibraryScreenProps) {
  const { config } = props;
  const {
    openItem,
    editor,
    closeEditor,
    withShortcuts,
    openShortcuts,
    closeShortcuts,
  } = useLibraryScreen(props);
  const { prompt, launch, confirm, seeGame, closePrompt } = useLaunchGame();
  const { menuOf, deleting, cancelDelete, confirmDelete } = useItemMenus({
    onLaunch: launch,
    onShortcuts: openShortcuts,
  });

  return (
    <div className="relative flex min-w-0 flex-1">
      <div inert={openItem !== undefined} className="flex min-w-0 flex-1">
        <LibraryPage {...props} onLaunch={launch} menuOf={menuOf} />
      </div>
      {openItem && (
        <div className="absolute inset-0 z-10 flex bg-background">
          <ItemDetailPage
            key={openItem.id}
            config={config}
            item={openItem}
            onLaunch={launch}
            onShortcuts={openShortcuts}
          />
        </div>
      )}
      {prompt && (
        <LaunchDialog
          prompt={prompt}
          onConfirm={confirm}
          onSeeGame={
            seeGame &&
            (() => {
              closeShortcuts();
              cancelDelete();
              seeGame();
            })
          }
          onClose={closePrompt}
        />
      )}
      {withShortcuts && (
        <ShortcutDialog game={withShortcuts} onClose={closeShortcuts} />
      )}
      {deleting && (
        <DeleteDialog
          title={deleting.title}
          onConfirm={confirmDelete}
          onClose={cancelDelete}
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
