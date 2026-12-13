"use client";

import { AlertDialog } from "@niloodev/frog-ui";

import { typeOf } from "@/modules/library/library.utils";
import { StatusBadge, Icon } from "@/shared/components/atoms";
import { GridBackground } from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { messages } from "./ItemDetailPage.messages";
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
  const t = useText();
  const { config, item, onLaunch } = props;
  const {
    titleRef,
    titleSize,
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
          section={t(config.label)}
          title={item.title}
          error={error}
          isArchived={item.status === "archived"}
          onBack={back}
          onEdit={edit}
          onToggleArchive={toggleArchive}
          onDelete={askToDelete}
        />

        <div className="mx-auto grid w-full max-w-[1100px] grid-cols-[260px_minmax(0,1fr)] gap-9 p-12">
          <DetailPoster item={item} color={type.color} onPatch={patch} />

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span className="flex" style={{ color: type.color }}>
                <Icon name={type.icon} size={16} />
              </span>
              <span
                className="font-pixel text-[14px] uppercase tracking-[0.14em]"
                style={{ color: type.color }}
              >
                {t(type.label)}
              </span>
              {item.year !== undefined && (
                <span className="text-[12px] text-text-dim">· {item.year}</span>
              )}
              <StatusBadge status={item.status} />
            </div>

            <h1
              ref={titleRef}
              tabIndex={-1}
              className={`mb-4 break-words outline-none font-pixel leading-[0.95] text-text-strong ${titleSize}`}
            >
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
              notes={item.notes}
              onSave={(notes) => patch({ notes })}
            />
          </div>
        </div>
      </main>

      <AlertDialog
        tone="danger"
        cancelLabel={t(frogMessages.cancel)}
        open={isDeleting}
        title={t(messages.deleteDialog)}
        confirmLabel={t(messages.delete)}
        onConfirm={confirmDelete}
        onOpenChange={whenClosed(cancelDelete)}
      >
        {t(messages.delete)}{" "}
        <strong className="text-text-strong">{item.title}</strong>?{" "}
        {t(messages.deleteWarning)}
      </AlertDialog>
    </div>
  );
}
