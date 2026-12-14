"use client";

import {
  Alert,
  AlertDialog,
  Button,
  Dialog,
  IconButton,
  Input,
  NumberInput,
  Rating,
  Textarea,
  Tooltip,
} from "@niloodev/frog-ui";

import { MAX_YEAR } from "@/core/models/items";
import { InstalledButton } from "@/modules/library/components/organisms/InstalledButton";
import { CoverButton } from "@/modules/library/components/organisms/CoverButton";
import { GenreInput } from "@/modules/library/components/molecules";
import { Icon } from "@/shared/components/atoms";
import { ColorField, ImagePicker } from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { COVER_LIMITS, ICON_LIMITS, whenClosed } from "@/shared/utils";

import { GAME_COLORS } from "./ItemEditor.constants";
import { messages } from "./ItemEditor.messages";
import { useItemEditor } from "./ItemEditor.hook";
import type { ItemEditorProps } from "./ItemEditor.types";
import { GameFields, MediaFields } from "./subcomponents";

export function ItemEditor(props: ItemEditorProps) {
  const t = useText();
  const { domain, item, onClose } = props;
  const {
    draft,
    dialogLabel,
    suggestions,
    change,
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
          <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] items-start gap-4">
            <ImagePicker
              label={t(messages.cover)}
              aspect={2 / 3}
              image={draft.cover}
              limits={COVER_LIMITS}
              onChange={(cover) => change({ cover })}
              actions={
                <CoverButton
                  item={draft}
                  onPick={(cover) => change({ cover })}
                />
              }
            />
            {draft.domain === "games" && (
              <ImagePicker
                label={t(messages.icon)}
                aspect={1}
                isCompact
                image={draft.icon}
                limits={ICON_LIMITS}
                onChange={(icon) => change({ icon })}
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
            )}
          </div>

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
            <ColorField
              label={t(messages.color)}
              hint={t(messages.colorHint)}
              value={draft.color}
              presets={GAME_COLORS}
              onValueChange={(color) => change({ color })}
            />
          )}

          <div className="grid grid-cols-[140px_1fr] gap-4">
            <NumberInput
              label={t(messages.year)}
              min={0}
              max={MAX_YEAR}
              step={1}
              value={draft.year ?? null}
              increaseLabel={t(frogMessages.increase)}
              decreaseLabel={t(frogMessages.decrease)}
              onValueChange={(year) =>
                change({ year: year === null ? undefined : Math.trunc(year) })
              }
            />
            <Rating
              showLabel
              label={t(messages.rating)}
              value={draft.rating}
              onValueChange={(rating) => change({ rating })}
              size="md"
              clearable
              scoreLabel={(score, max) => t(frogMessages.score(score, max))}
            />
          </div>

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
