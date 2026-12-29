"use client";

import {
  Alert,
  Button,
  Cover,
  Dialog,
  Divider,
  Spinner,
  StatusDot,
  Switch,
} from "@niloodev/frog-ui";

import { Icon, PlayMark } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { useShortcutDialog } from "./ShortcutDialog.hook";
import { messages } from "./ShortcutDialog.messages";
import type { ShortcutDialogProps } from "./ShortcutDialog.types";

/** Creates and removes the Windows shortcuts of a game. Each change happens at once. */
export function ShortcutDialog(props: ShortcutDialogProps) {
  const t = useText();
  const { game, onClose } = props;
  const {
    places,
    error,
    note,
    isRetrying,
    isPinning,
    cannotOpen,
    firstSwitchRef,
    taskbarRef,
    retry,
    change,
    pin,
  } = useShortcutDialog(props);

  return (
    <Dialog
      closeLabel={t(frogMessages.closeDialog)}
      open
      onOpenChange={whenClosed(onClose)}
      title={t(messages.dialog)}
      size="md"
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4">
          <Cover
            title={game.title}
            src={game.icon || game.cover || undefined}
            art={<PlayMark size={40} aria-hidden />}
            aspect={1}
            className="w-16 flex-none"
          />
          <div className="min-w-0">
            <div className="line-clamp-2 break-words text-[14px] text-text-strong">
              {game.title}
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-text-dim">
              {t(messages.about)}
            </p>
          </div>
        </div>

        {cannotOpen && <Alert tone="warning">{t(messages.cannotOpen)}</Alert>}
        {error && <Alert tone="danger">{t(error)}</Alert>}

        {places ? (
          <div className="flex flex-col gap-4">
            <Switch
              ref={firstSwitchRef}
              side="end"
              label={t(messages.desktop)}
              description={t(messages.desktopHint)}
              checked={places.desktop}
              disabled={isPinning}
              onCheckedChange={(isOn) => change("desktop", isOn)}
            />
            <Divider />
            <Switch
              side="end"
              label={t(messages.startMenu)}
              description={t(messages.startMenuHint)}
              checked={places.startMenu}
              disabled={isPinning}
              onCheckedChange={(isOn) => change("startMenu", isOn)}
            />
            <Divider />
            <div className="flex items-center gap-4">
              <div ref={taskbarRef} tabIndex={-1} className="min-w-0 flex-1">
                <div className="text-[13px] text-text-strong">
                  {t(messages.taskbar)}
                </div>
                <div role="status" className="text-[12px] text-text-dim">
                  {t(
                    isPinning
                      ? messages.waiting
                      : places.taskbar
                        ? messages.pinnedHint
                        : messages.taskbarHint,
                  )}
                </div>
              </div>
              {places.taskbar ? (
                <StatusDot tone="success">{t(messages.pinned)}</StatusDot>
              ) : (
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={t(messages.pinToTaskbar)}
                  onClick={pin}
                  loading={isPinning}
                >
                  {t(messages.pin)}
                </Button>
              )}
            </div>
            {note && <Alert tone="warning">{t(note)}</Alert>}
          </div>
        ) : error ? (
          <Button
            variant="secondary"
            size="sm"
            className="self-start"
            icon={<Icon name="refresh" size={14} />}
            onClick={retry}
            loading={isRetrying}
          >
            {t(messages.tryAgain)}
          </Button>
        ) : (
          <Spinner label={t(messages.loading)} />
        )}
      </div>
    </Dialog>
  );
}
