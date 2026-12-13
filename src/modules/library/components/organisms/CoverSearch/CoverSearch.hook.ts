"use client";

import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent } from "react";

import { COVER_SOURCES } from "@/core/models/covers";
import type { CoverSourceId } from "@/core/models/covers";
import {
  browseImages,
  downloadCover,
  findCovers,
  IMAGE_LIMITS,
  releaseCovers,
  sourcesFor,
} from "@/modules/library/services";
import type { CoverOption } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";
import { readImage } from "@/shared/utils";

import { messages } from "./CoverSearch.messages";
import type { CoverSearchProps } from "./CoverSearch.types";

const namesOf = (sources: CoverSourceId[]) =>
  sources.map((source) => COVER_SOURCES[source].name).join(", ");

export function useCoverSearch({
  kind,
  shape,
  title,
  onPick,
  onClose,
}: CoverSearchProps) {
  const { account } = useApp();
  const [query, setQuery] = useState(title);
  const [options, setOptions] = useState<CoverOption[] | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<Message | null>(null);
  const [warning, setWarning] = useState<Message | null>(null);
  const keys = {
    tmdbToken: account.data?.tmdbToken ?? "",
    steamGridDbKey: account.data?.steamGridDbKey ?? "",
  };
  const { ready, waiting } = sourcesFor(kind, shape, keys);
  const shown = useRef<CoverOption[]>([]);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      releaseCovers(shown.current);
      shown.current = [];
    };
  }, []);

  const show = (next: CoverOption[]) => {
    releaseCovers(shown.current);
    shown.current = next;
    setOptions(next);
  };

  const search = async (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const term = query.trim();
    if (!term || isBusy || ready.length === 0) return;

    setIsBusy(true);
    setError(null);
    setWarning(null);
    const result = await findCovers({
      kind,
      shape,
      title: term,
      keys,
      sources: ready,
    });
    if (!isMounted.current) {
      if (result.ok) releaseCovers(result.options);
      return;
    }
    setIsBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    show(result.options);
    setWarning(result.warning ?? null);
  };

  const browse = async () => {
    setError(null);
    const result = await browseImages(query.trim(), kind, shape);
    if ("error" in result) setError(result.error);
  };

  const pick = async (option: CoverOption) => {
    setIsBusy(true);
    setError(null);
    const result = await downloadCover(option, shape);
    if (!isMounted.current) return;
    setIsBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onPick(result.cover);
    onClose();
  };

  return {
    query,
    setQuery,
    options,
    isBusy,
    error,
    warning,
    status: isBusy
      ? messages.loading
      : options && messages.count(options.length),
    canSearch: query.trim() !== "" && !isBusy,
    hasSources: ready.length > 0,
    hasTvmaze: ready.includes("tvmaze"),
    readyNames: namesOf(ready),
    waitingNames: namesOf(waiting),
    handlePaste: async (event: ClipboardEvent) => {
      event.stopPropagation();
      const image = [...event.clipboardData.files].find((file) =>
        file.type.startsWith("image/"),
      );
      if (!image) {
        const typed = event.target;
        const isTyping =
          typed instanceof HTMLInputElement ||
          typed instanceof HTMLTextAreaElement;
        if (!(isTyping && event.clipboardData.getData("text") !== ""))
          setError(messages.noImage);
        return;
      }
      event.preventDefault();
      setError(null);
      try {
        onPick(await readImage(image, IMAGE_LIMITS[shape]));
        onClose();
      } catch {
        setError(messages.notAnImage);
      }
    },
    search,
    browse,
    pick,
  };
}
