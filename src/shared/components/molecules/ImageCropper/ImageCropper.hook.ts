"use client";

import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, SyntheticEvent } from "react";

import {
  CENTERED_VIEW,
  cropArea,
  encodeImage,
  moveView,
  zoomView,
} from "@/shared/utils";
import type { ImageSize } from "@/shared/utils";

import type { ImageCropperProps } from "./ImageCropper.types";

const KEY_STEP = 0.05;
const ZOOM_STEP = 0.1;
const MOVES: Record<string, [right: number, down: number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};
const ZOOMS: Record<string, number> = {
  "+": ZOOM_STEP,
  "=": ZOOM_STEP,
  "-": -ZOOM_STEP,
};

const percent = (value: number) => `${value * 100}%`;

export function useImageCropper({
  limits,
  onCrop,
  onClose,
}: Omit<ImageCropperProps, "source">) {
  const aspect = limits.maxWidth / limits.maxHeight;
  const imageRef = useRef<HTMLImageElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState<ImageSize | null>(null);
  const [view, setView] = useState(CENTERED_VIEW);
  const [hasFailed, setHasFailed] = useState(false);
  const area = size && cropArea(size, aspect, view);

  const move = (right: number, down: number) => {
    if (size)
      setView((current) => moveView(size, aspect, current, right, down));
  };
  const zoomTo = (zoom: number) =>
    setView((current) => zoomView(current, zoom));
  const zoomBy = (step: number) =>
    setView((current) => zoomView(current, current.zoom + step));

  return {
    imageRef,
    aspect,
    zoom: view.zoom,
    zoomTo,
    hasFailed,
    canCrop: area !== null && !hasFailed,
    imageStyle: size &&
      area && {
        width: percent(size.width / area.width),
        height: percent(size.height / area.height),
        left: percent(-area.x / area.width),
        top: percent(-area.y / area.height),
      },
    handleLoad: ({ currentTarget }: SyntheticEvent<HTMLImageElement>) =>
      setSize({
        width: currentTarget.naturalWidth,
        height: currentTarget.naturalHeight,
      }),
    handleError: () => setHasFailed(true),
    handlePointerDown: (event: PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      lastPoint.current = { x: event.clientX, y: event.clientY };
    },
    handlePointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (!lastPoint.current) return;
      const frame = event.currentTarget.getBoundingClientRect();
      move(
        (lastPoint.current.x - event.clientX) / frame.width,
        (lastPoint.current.y - event.clientY) / frame.height,
      );
      lastPoint.current = { x: event.clientX, y: event.clientY };
    },
    handlePointerEnd: () => {
      lastPoint.current = null;
    },
    handleWheel: (deltaY: number) => {
      if (deltaY !== 0) zoomBy(deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP);
    },
    handleKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const step = MOVES[event.key];
      const zoomStep = ZOOMS[event.key];
      if (!step && !zoomStep) return;
      event.preventDefault();
      if (step) move(...step);
      else zoomBy(zoomStep);
    },
    confirm: () => {
      if (!imageRef.current || !area) return;
      try {
        onCrop(encodeImage(imageRef.current, area, limits));
        onClose();
      } catch {
        setHasFailed(true);
      }
    },
  };
}
