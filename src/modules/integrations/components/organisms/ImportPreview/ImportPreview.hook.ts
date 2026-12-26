"use client";

import type { DataColumn } from "@niloodev/frog-ui";
import { useMemo, useState } from "react";

import { connectorOf } from "@/modules/integrations/connectors";
import type { NewTitle } from "@/modules/integrations/engine";
import { useText } from "@/shared/i18n";

import { messages } from "./ImportPreview.messages";
import type { ImportPreviewProps } from "./ImportPreview.types";

export const idOf = ({ title }: NewTitle) => title.externalId;

export function useImportPreview({ preview, onImport }: ImportPreviewProps) {
  const t = useText();
  const [chosen, setChosen] = useState(() =>
    preview.titles.filter(({ title }) => title.isSuggested).map(idOf),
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
        value: ({ match }) => t(match ? messages.linked : messages.fresh),
        width: "8rem",
        sortable: true,
      },
    ],
    [t],
  );

  return {
    name: connectorOf(preview.service).name,
    rows,
    columns,
    chosen,
    setChosen,
    start: () => onImport(new Set(chosen)),
    labels: {
      selectAll: t(messages.selectAll),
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
