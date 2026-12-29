"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import type {
  Pinned,
  ShortcutPlace,
  ShortcutPlaces,
} from "@/core/models/shortcuts";
import { canLaunch } from "@/modules/library/rules";
import {
  findShortcuts,
  pinShortcut,
  switchShortcut,
} from "@/modules/library/services";
import type { PlacesResult } from "@/modules/library/services";
import type { Message } from "@/shared/i18n";

import { messages } from "./ShortcutDialog.messages";
import type { ShortcutDialogProps } from "./ShortcutDialog.types";

const PIN_NOTES: Record<Pinned, Message | null> = {
  yes: null,
  no: messages.notPinned,
  unavailable: messages.unavailable,
};

export function useShortcutDialog({ game }: ShortcutDialogProps) {
  const [places, setPlaces] = useState<ShortcutPlaces | null>(null);
  const [error, setError] = useState<Message | null>(null);
  const [note, setNote] = useState<Message | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isPinning, setIsPinning] = useState(false);
  const lastWork = useRef<Promise<void>>(Promise.resolve());
  const firstSwitchRef = useRef<HTMLInputElement>(null);
  const taskbarRef = useRef<HTMLDivElement>(null);
  const lostButton = useRef<"retry" | "pin" | null>(null);

  /** In order: each answer says where the game has shortcuts after its own change. */
  const inTurn = (work: () => Promise<void>) => {
    lastWork.current = lastWork.current.then(work);
    return lastWork.current;
  };

  const showPlaces = (result: PlacesResult) => {
    setError(result.ok ? null : result.error);
    if (result.ok) setPlaces(result.places);
  };

  const loadOnce = useEffectEvent(() => findShortcuts(game).then(showPlaces));
  useEffect(() => void loadOnce(), []);

  // The button that was pressed is gone, and the focus it had with it.
  useEffect(() => {
    if (places === null || lostButton.current === null) return;
    const next =
      lostButton.current === "pin"
        ? taskbarRef.current
        : firstSwitchRef.current;
    lostButton.current = null;
    next?.focus();
  }, [places]);

  const retry = async () => {
    setIsRetrying(true);
    const result = await findShortcuts(game);
    if (result.ok) lostButton.current = "retry";
    showPlaces(result);
    setIsRetrying(false);
  };

  const change = (place: ShortcutPlace, isOn: boolean) =>
    inTurn(async () => {
      setError(null);
      setNote(null);
      showPlaces(await switchShortcut(game, place, isOn));
    });

  const pin = () => {
    setIsPinning(true);
    return inTurn(async () => {
      setError(null);
      setNote(null);
      const result = await pinShortcut(game);
      if (result.ok) {
        const taskbar = result.places.taskbar || result.pinned === "yes";
        if (taskbar) lostButton.current = "pin";
        setPlaces({ ...result.places, taskbar });
        setNote(PIN_NOTES[result.pinned]);
      } else setError(result.error);
      setIsPinning(false);
    });
  };

  return {
    places,
    error,
    note,
    isRetrying,
    isPinning,
    cannotOpen: !canLaunch(game),
    firstSwitchRef,
    taskbarRef,
    retry,
    change,
    pin,
  };
}
