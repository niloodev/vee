"use client";

import { typeOf } from "@/modules/library/library.utils";
import { Alert, Badge, Icon } from "@/shared/components/atoms";
import { ConfirmDialog, GridBackground } from "@/shared/components/molecules";

import { useItemDetailPage } from "./ItemDetailPage.hook";
import type { ItemDetailPageProps } from "./ItemDetailPage.types";
import {
  DetailPanel,
  DetailPoster,
  DetailToolbar,
  InlineNotes,
  LaunchPanel,
  ProgressPanel,
} from "./subcomponents";

export function ItemDetailPage(props: ItemDetailPageProps) {
  const { config, item, onLaunch } = props;
  const {
    error,
    isDeleting,
    back,
    edit,
    patch,
    trackEpisodes,
    trackMinutes,
    finish,
    changeStatus,
    toggleArchive,
    askToDelete,
    cancelDelete,
    confirmDelete,
  } = useItemDetailPage(props);

  const type =
    config.types.find((option) => option.value === typeOf(item)) ??
    config.types[0];
  const summary = item.domain === "media" ? item.synopsis : item.description;

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden font-mono">
      <GridBackground />
      <main className="relative flex flex-1 flex-col overflow-y-auto">
        <DetailToolbar
          section={config.label}
          title={item.title}
          isArchived={item.status === "archived"}
          onBack={back}
          onEdit={edit}
          onToggleArchive={toggleArchive}
          onDelete={askToDelete}
        />

        <div className="mx-auto grid w-full max-w-[1100px] grid-cols-[260px_minmax(0,1fr)] gap-9 p-12">
          <DetailPoster item={item} color={type.color} onPatch={patch} />

          <div className="min-w-0">
            {error && (
              <div className="mb-5">
                <Alert tone="danger">{error}</Alert>
              </div>
            )}

            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="flex" style={{ color: type.color }}>
                <Icon name={type.icon} size={16} />
              </span>
              <span
                className="font-pixel text-[14px] uppercase tracking-[0.14em]"
                style={{ color: type.color }}
              >
                {type.value}
              </span>
              {item.year !== undefined && (
                <span className="text-[12px] text-text-dim">· {item.year}</span>
              )}
              <Badge status={item.status} />
            </div>

            <h1 className="mb-4 break-words font-pixel text-[56px] leading-[0.95] text-text-strong">
              {item.title}
            </h1>
            {summary && (
              <p className="mb-5 max-w-[600px] whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-text-body">
                {summary}
              </p>
            )}

            {item.domain === "media" && (
              <ProgressPanel
                item={item}
                onStepEpisodes={trackEpisodes}
                onStepMinutes={trackMinutes}
                onFinish={finish}
              />
            )}
            {item.domain === "games" && (
              <LaunchPanel game={item} onLaunch={() => onLaunch(item)} />
            )}
            <DetailPanel item={item} onPatch={patch} onStatus={changeStatus} />
            <InlineNotes
              key={item.notes}
              notes={item.notes}
              onSave={(notes) => patch({ notes })}
            />
          </div>
        </div>
      </main>

      <ConfirmDialog
        open={isDeleting}
        title="delete-item.sh"
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      >
        Delete <strong className="text-text-strong">{item.title}</strong>? This
        cannot be undone. Archive it instead to keep it on record.
      </ConfirmDialog>
    </div>
  );
}
