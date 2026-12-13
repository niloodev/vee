"use client";

import { Alert, Button, Dialog } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { frogMessages, useText } from "@/shared/i18n";
import { MAX_ZOOM, keepPasteInside, whenClosed } from "@/shared/utils";

import { useImageCropper } from "./ImageCropper.hook";
import { messages } from "./ImageCropper.messages";
import type { ImageCropperProps } from "./ImageCropper.types";

export function ImageCropper(props: ImageCropperProps) {
  const { source, onClose } = props;
  const t = useText();
  const {
    imageRef,
    aspect,
    zoom,
    zoomTo,
    hasFailed,
    canCrop,
    imageStyle,
    handleLoad,
    handleError,
    handlePointerDown,
    handlePointerMove,
    handlePointerEnd,
    handleWheel,
    handleKeyDown,
    confirm,
  } = useImageCropper(props);

  return (
    <Dialog
      onPaste={keepPasteInside}
      closeLabel={t(frogMessages.closeDialog)}
      open
      onOpenChange={whenClosed(onClose)}
      title={t(messages.dialog)}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {t(messages.cancel)}
          </Button>
          <Button
            variant="primary"
            icon={<Icon name="check" size={14} />}
            disabled={!canCrop}
            onClick={confirm}
          >
            {t(messages.use)}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-4 p-5">
        {hasFailed ? (
          <Alert tone="danger">{t(messages.notRead)}</Alert>
        ) : (
          <>
            <div
              role="group"
              tabIndex={0}
              data-autofocus
              aria-label={t(messages.frame)}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onWheel={(event) => handleWheel(event.deltaY)}
              onKeyDown={handleKeyDown}
              style={{ aspectRatio: aspect }}
              className="relative h-[330px] max-w-full cursor-move touch-none overflow-hidden rounded-md border border-border-strong bg-surface-well"
            >
              <img
                ref={imageRef}
                src={source}
                alt=""
                draggable={false}
                onLoad={handleLoad}
                onError={handleError}
                style={imageStyle ?? { opacity: 0 }}
                className="pointer-events-none absolute max-w-none select-none"
              />
            </div>
            <label className="flex w-full items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-text-dim">
              {t(messages.zoom)}
              <input
                type="range"
                min={1}
                max={MAX_ZOOM}
                step={0.05}
                value={zoom}
                aria-valuetext={`${Math.round(zoom * 100)}%`}
                onChange={(event) => zoomTo(Number(event.target.value))}
                className="flex-1 cursor-pointer accent-accent"
              />
            </label>
            <p className="text-[11px] text-text-dim">{t(messages.hint)}</p>
          </>
        )}
      </div>
    </Dialog>
  );
}
