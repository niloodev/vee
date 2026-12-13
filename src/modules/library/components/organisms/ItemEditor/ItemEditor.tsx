"use client";

import { Alert, Button, Input, Rating, Textarea } from "@niloodev/frog-ui";

import { InstalledButton } from "@/modules/library/components/organisms/InstalledButton";
import { CoverButton } from "@/modules/library/components/organisms/CoverButton";
import { GenreInput } from "@/modules/library/components/molecules";
import { Icon } from "@/shared/components/atoms";
import {
  ColorField,
  ConfirmDialog,
  Dialog,
} from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { COVER_LIMITS, ICON_LIMITS, focusFirstInput } from "@/shared/utils";

import { GAME_COLORS } from "./ItemEditor.constants";
import { messages } from "./ItemEditor.messages";
import { useItemEditor } from "./ItemEditor.hook";
import type { ItemEditorProps } from "./ItemEditor.types";
import { GameFields, ImageField, MediaFields } from "./subcomponents";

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
    canSave,
    titleError,
    titleRef,
    requestClose,
    keepEditing,
  } = useItemEditor(props);

  return (
    <>
      <Dialog
        open
        onClose={requestClose}
        label={t(dialogLabel)}
        width={600}
        title={`${item ? "edit" : "add"}-${domain === "games" ? "game" : "title"}.sh`}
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
                disabled={!canSave}
              >
                {t(item ? messages.save : messages.add)}
              </Button>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-4 p-5">
          {canChooseInstalled && (
            <div>
              <InstalledButton onPick={pickProgram} />
            </div>
          )}
          <div className="flex items-start gap-6">
            <ImageField
              label={t(messages.cover)}
              shape="cover"
              image={draft.cover}
              limits={COVER_LIMITS}
              onChange={(cover) => change({ cover })}
            >
              <CoverButton item={draft} onPick={(cover) => change({ cover })} />
            </ImageField>
            {draft.domain === "games" && (
              <ImageField
                label={t(messages.icon)}
                shape="icon"
                image={draft.icon}
                limits={ICON_LIMITS}
                onChange={(icon) => change({ icon })}
              >
                <CoverButton
                  item={draft}
                  shape="icon"
                  onPick={(icon) => change({ icon })}
                />
                {hasProgram && (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Icon name="monitor" size={14} />}
                    aria-label={t(messages.programIcon)}
                    disabled={isReading}
                    onClick={takeProgramIcon}
                  >
                    {t(messages.programIconShort)}
                  </Button>
                )}
              </ImageField>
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
            <Input
              label={t(messages.year)}
              type="number"
              min={0}
              max={9999}
              value={draft.year ?? ""}
              onChange={(event) =>
                change({
                  year:
                    event.target.value === ""
                      ? undefined
                      : Math.trunc(Number(event.target.value)),
                })
              }
            />
            <div role="group" aria-label={t(messages.rating)}>
              <span className="text-[11px] uppercase tracking-[0.14em] text-text-dim">
                {t(messages.rating)}
              </span>
              <div className="flex items-center gap-2 pt-2.5">
                <Rating
                  label={t(messages.rating)}
                  size="md"
                  scoreLabel={(score, max) => t(frogMessages.score(score, max))}
                  value={draft.rating}
                  onValueChange={(rating) => change({ rating })}
                />
                {draft.rating > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Icon name="x" size={14} />}
                    onClick={(event) => {
                      focusFirstInput(event);
                      change({ rating: 0 });
                    }}
                  >
                    {t(messages.clearRating)}
                  </Button>
                )}
              </div>
            </div>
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

      <ConfirmDialog
        open={isLeaving}
        title="discard-changes.sh"
        label={t(messages.discardDialog)}
        confirmLabel={t(messages.discard)}
        cancelLabel={t(messages.keepEditing)}
        onConfirm={onClose}
        onCancel={keepEditing}
      >
        {t(messages.question)}
      </ConfirmDialog>
    </>
  );
}
