"use client";

import { Container, GridBackground, Tag } from "@niloodev/frog-ui";

import { DeleteDialog } from "@/modules/library/components/organisms";
import { platformAndYear, typeOf } from "@/modules/library/library.utils";
import { StatusBadge, Icon } from "@/shared/components/atoms";
import { MenuArea } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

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
  const { config, item, onLaunch, onShortcuts } = props;
  const {
    titleRef,
    titleSize,
    error,
    isDeleting,
    back,
    outside,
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
    menu,
  } = useItemDetailPage(props);

  const type = config.types.find(({ value }) => value === typeOf(item));
  const summary = item.domain === "media" ? item.synopsis : item.description;

  return (
    <MenuArea
      {...menu}
      className="relative flex flex-1 flex-col overflow-hidden font-mono"
    >
      <GridBackground interactive fade />
      <main className="relative flex flex-1 flex-col overflow-y-auto">
        <DetailToolbar
          section={t(config.label)}
          title={item.title}
          error={error}
          isArchived={item.status === "archived"}
          onBack={back}
          outside={outside}
          onEdit={edit}
          onToggleArchive={toggleArchive}
          onDelete={askToDelete}
        />

        <Container
          size="md"
          className="grid grid-cols-[260px_minmax(0,1fr)] gap-9 py-12"
        >
          <DetailPoster item={item} onPatch={patch} />

          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              {type && (
                <Tag
                  tone={type.tone}
                  icon={<Icon name={type.icon} size={13} />}
                >
                  {t(type.label)}
                </Tag>
              )}
              {item.domain === "media" && item.year !== undefined && (
                <span className="text-[12px] text-text-dim">· {item.year}</span>
              )}
              {item.domain === "games" && platformAndYear(item) && (
                <span className="min-w-0 break-words text-[12px] text-text-dim">
                  {platformAndYear(item)}
                </span>
              )}
              <StatusBadge status={item.status} />
            </div>

            <h1
              ref={titleRef}
              data-page-title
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
              <LaunchPanel
                game={item}
                isFollowed={outside !== undefined}
                onLaunch={() => onLaunch(item)}
                onShortcuts={() => onShortcuts(item)}
              />
            )}
            <DetailPanel item={item} onPatch={patch} onStatus={changeStatus} />
            <InlineNotes
              notes={item.notes}
              onSave={(notes) => patch({ notes })}
            />
          </div>
        </Container>
      </main>

      {isDeleting && (
        <DeleteDialog
          title={item.title}
          onConfirm={confirmDelete}
          onClose={cancelDelete}
        />
      )}
    </MenuArea>
  );
}
