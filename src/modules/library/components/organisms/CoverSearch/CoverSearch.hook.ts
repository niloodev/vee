"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import {
  downloadCover,
  findCovers,
  releaseCovers,
} from "@/modules/library/services";
import type { CoverOption } from "@/modules/library/services";
import { useApp } from "@/modules/shell/store/appSlice";
import type { Message } from "@/shared/i18n";

import type { CoverSearchProps } from "./CoverSearch.types";

export function useCoverSearch({
  kind,
  title,
  onPick,
  onClose,
}: CoverSearchProps) {
  const { account } = useApp();
  const [query, setQuery] = useState(title);
  const [options, setOptions] = useState<CoverOption[] | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<Message | null>(null);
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
    if (!term || isBusy) return;

    setIsBusy(true);
    setError(null);
    const result = await findCovers(kind, term, {
      tmdbToken: account.data?.tmdbToken ?? "",
      steamGridDbKey: account.data?.steamGridDbKey ?? "",
    });
    if (!isMounted.current) {
      if (result.ok) releaseCovers(result.options);
      return;
    }
    setIsBusy(false);
    if (result.ok) show(result.options);
    else setError(result.error);
  };

  const pick = async (option: CoverOption) => {
    setIsBusy(true);
    setError(null);
    const result = await downloadCover(option);
    if (!isMounted.current) return;
    setIsBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onPick(result.cover);
    onClose();
  };

  return { query, setQuery, options, isBusy, error, search, pick };
}
