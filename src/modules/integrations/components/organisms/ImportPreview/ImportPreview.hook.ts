"use client";

import type { DataColumn } from "@niloodev/frog-ui";
import { useMemo, useState } from "react";

import { connectorOf } from "@/modules/integrations/connectors";
import type { NewTitle } from "@/modules/integrations/engine";
import { useText } from "@/shared/i18n";

import { messages } from "./ImportPreview.messages";
import type { ImportPreviewProps } from "./ImportPreview.types";

export const idOf = ({ title }: NewTitle) => title.externalId;

export function useImportPreview({
  preview,
  integration,
  onImport,
  onClose,
}: ImportPreviewProps) {
  const t = useText();
  const [chosen, setChosen] = useState(() =>
    preview.titles.filter(({ isChosen }) => isChosen).map(idOf),
  );

  const rows = useMemo(() => preview.titles.toReversed(), [preview.titles]);
  const columns = useMemo<DataColumn<NewTitle>[]>(
    () => [
      {
        id: "title",
        label: t(messages.title),
        value: ({ title }) => title.name,
        sortable: true,
      },
      {
        id: "kind",
        label: t(messages.kind),
        value: ({ title }) => t(title.about),
        width: "12rem",
        sortable: true,
      },
      {
        id: "place",
        label: t(messages.place),
        value: ({ match, isLeftOut }) => {
          if (match) return t(messages.linked);
          return t(isLeftOut ? messages.leftOut : messages.fresh);
        },
        width: "9rem",
        sortable: true,
      },
    ],
    [t],
  );

  const isFirst = !integration?.imported;
  const start = () => onImport(new Set(chosen));
  const primary = () => {
    if (rows.length === 0)
      return isFirst
        ? { label: messages.finish, icon: "check" as const, onClick: start }
        : { label: messages.close, onClick: onClose };
    if (isFirst && chosen.length === 0)
      return { label: messages.none, onClick: start };
    return {
      label: messages.import(chosen.length),
      icon: "download" as const,
      isDisabled: chosen.length === 0,
      onClick: start,
    };
  };

  return {
    name: connectorOf(preview.service).name,
    rows,
    columns,
    chosen,
    setChosen,
    primary: primary(),
    cancelLabel: isFirst ? messages.cancel : messages.close,
    newOnes: messages.newOnes(integration?.autoSync ?? true),
    labels: {
      selectAll: t(messages.selectAll),
      pagination: t(messages.pagination),
      selectRow: (name: string) => t(messages.selectRow(name)),
      selected: (count: number) => t(messages.selected(count)),
      clear: t(messages.clear),
      selectEvery: (total: number) => t(messages.selectEvery(total)),
      count: (total: number) => t(messages.count(total)),
      range: (first: number, last: number, total: number) =>
        t(messages.range(first, last, total)),
    },
  };
}
