"use client";

import {
  Alert,
  AlertDialog,
  Button,
  Dialog,
  IconButton,
  Input,
  Textarea,
  Tooltip,
} from "@niloodev/frog-ui";

import { InstalledButton } from "@/modules/library/components/organisms/InstalledButton";
import { CoverButton } from "@/modules/library/components/organisms/CoverButton";
import { CoverSearch } from "@/modules/library/components/organisms/CoverSearch";
import { GenreInput } from "@/modules/library/components/molecules";
import { Icon } from "@/shared/components/atoms";
import { ColorField, ImagePicker } from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import {
  BANNER_LIMITS,
  COVER_LIMITS,
  ICON_LIMITS,
  whenClosed,
} from "@/shared/utils";

import { GAME_COLORS } from "./ItemEditor.constants";
import { messages } from "./ItemEditor.messages";
import { useItemEditor } from "./ItemEditor.hook";
import type { ItemEditorProps } from "./ItemEditor.types";
import { GameFields, MediaFields, YearAndRating } from "./subcomponents";

export function ItemEditor(props: ItemEditorProps) {
  const t = useText();
  const { domain, item, onClose } = props;
  const {
    draft,
    dialogLabel,
    suggestions,
    change,
    searchEntry,
    iconEntries,
    search,
    pickProgram,
    takeProgramIcon,
    isReading,
    hasProgram,
    canChooseInstalled,
    save,
    error,
    isLeaving,
    isSaving,
    titleError,
    titleRef,
    requestClose,
    keepEditing,
  } = useItemEditor(props);

  return (
    <>
      <Dialog
        closeLabel={t(frogMessages.closeDialog)}
        open
        onOpenChange={whenClosed(requestClose)}
        title={t(dialogLabel)}
        size="lg"
        footer={
          <div className="flex items-center gap-3">
            {error && <Alert tone="danger">{t(error)}</Alert>}
            <div className="ml-auto flex gap-2">
              <Button variant="ghost" onClick={requestClose}>
                {t(messages.cancel)}
              </Button>
              <Button
                variant="primary"
                icon={<Icon name={item ? "check" : "plus"} size={15} />}
                onClick={save}
                loading={isSaving}
                disabled={isReading}
              >
                {t(item ? messages.save : messages.add)}
              </Button>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          {canChooseInstalled && (
            <div>
              <InstalledButton onPick={pickProgram} />
            </div>
          )}
          <Input
            ref={titleRef}
            label={t(messages.title)}
            required
            error={titleError ? t(titleError) : undefined}
            data-autofocus
            maxLength={300}
            value={draft.title}
            onChange={(event) => change({ title: event.target.value })}
            placeholder={t(
              domain === "games" ? messages.gameExample : messages.titleExample,
            )}
          />

          <div className="grid grid-cols-[16rem_minmax(0,1fr)] items-start gap-5">
            <ImagePicker
              label={t(messages.cover)}
              aspect={2 / 3}
              image={draft.cover}
              limits={COVER_LIMITS}
              onChange={(cover) => change({ cover })}
              menuItems={[searchEntry("cover")]}
              actions={
                <CoverButton
                  item={draft}
                  isIconOnly
                  onPick={(cover) => change({ cover })}
                />
              }
            />
            <div className="flex min-w-0 flex-col gap-4">
              <ImagePicker
                label={t(messages.banner)}
                hint={t(messages.bannerHint)}
                aspect={2}
                image={draft.banner}
                limits={BANNER_LIMITS}
                onChange={(banner) => change({ banner })}
                menuItems={[searchEntry("banner")]}
                actions={
                  <CoverButton
                    item={draft}
                    shape="banner"
                    isIconOnly
                    onPick={(banner) => change({ banner })}
                  />
                }
              />
              {draft.domain === "games" ? (
                <div className="grid grid-cols-[12rem_minmax(0,1fr)] items-start gap-4">
                  <ImagePicker
                    label={t(messages.icon)}
                    aspect={1}
                    isCompact
                    image={draft.icon}
                    limits={ICON_LIMITS}
                    onChange={(icon) => change({ icon })}
                    menuItems={iconEntries}
                    actions={
                      <>
                        <CoverButton
                          item={draft}
                          shape="icon"
                          isIconOnly
                          onPick={(icon) => change({ icon })}
                        />
                        {hasProgram && (
                          <Tooltip content={t(messages.programIcon)}>
                            <IconButton
                              variant="outline"
                              size="sm"
                              icon={<Icon name="monitor" size={14} />}
                              label={t(messages.programIcon)}
                              disabled={isReading}
                              onClick={takeProgramIcon}
                            />
                          </Tooltip>
                        )}
                      </>
                    }
                  />
                  <ColorField
                    label={t(messages.color)}
                    hint={t(messages.colorHint)}
                    value={draft.color}
                    presets={GAME_COLORS}
                    onValueChange={(color) => change({ color })}
                  />
                </div>
              ) : (
                <YearAndRating draft={draft} change={change} />
              )}
            </div>
          </div>

          {draft.domain === "media" ? (
            <MediaFields draft={draft} change={change} />
          ) : (
            <GameFields
              draft={draft}
              change={change}
              onPickProgram={pickProgram}
            />
          )}

          {draft.domain === "games" && (
            <YearAndRating draft={draft} change={change} />
          )}

          <GenreInput
            label={t(messages.genres)}
            value={draft.genres}
            onValueChange={(genres) => change({ genres })}
            placeholder={t(messages.genresHint)}
            suggestions={suggestions.map(t)}
          />

          <Textarea
            label={t(
              draft.domain === "media"
                ? messages.synopsis
                : messages.description,
            )}
            rows={3}
            maxLength={10000}
            placeholder={t(messages.about)}
            value={
              draft.domain === "media" ? draft.synopsis : draft.description
            }
            onChange={(event) =>
              change(
                draft.domain === "media"
                  ? { synopsis: event.target.value }
                  : { description: event.target.value },
              )
            }
          />
          <Textarea
            label={t(messages.notes)}
            rows={2}
            maxLength={10000}
            placeholder={t(messages.privateNotes)}
            value={draft.notes}
            onChange={(event) => change({ notes: event.target.value })}
          />
        </div>
      </Dialog>

      {search && <CoverSearch {...search} />}
      <AlertDialog
        tone="danger"
        open={isLeaving}
        title={t(messages.discardDialog)}
        confirmLabel={t(messages.discard)}
        cancelLabel={t(messages.keepEditing)}
        onConfirm={onClose}
        onOpenChange={whenClosed(keepEditing)}
      >
        {t(messages.question)}
      </AlertDialog>
    </>
  );
}
