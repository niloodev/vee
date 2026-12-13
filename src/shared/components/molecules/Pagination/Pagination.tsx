import {
  Pagination as PageNumbers,
  SegmentedControl,
  Text,
} from "@niloodev/frog-ui";

import { useText } from "@/shared/i18n";

import { messages } from "./Pagination.messages";
import type { PaginationProps } from "./Pagination.types";

export function Pagination({
  first,
  last,
  total,
  page,
  pageCount,
  pageSize,
  pageSizes,
  onPage,
  onPageSize,
}: PaginationProps) {
  const t = useText();

  return (
    <div className="mt-[26px] flex flex-wrap items-center justify-between gap-4 font-mono">
      <div className="flex flex-wrap items-center gap-4">
        <p className="text-[13px] text-text-dim">
          {t(messages.showing)}{" "}
          <span className="text-text-strong">
            {first}-{last}
          </span>{" "}
          {t(messages.of(total))}
        </p>
        <div className="flex items-center gap-2">
          <Text as="span" size="sm" color="dim" aria-hidden>
            {t(messages.perPage)}
          </Text>
          <SegmentedControl
            label={t(messages.itemsPerPage)}
            size="sm"
            items={pageSizes.map((size) => ({
              value: String(size),
              label: String(size),
            }))}
            value={String(pageSize)}
            onValueChange={(value) => onPageSize(Number(value))}
          />
        </div>
      </div>

      <div className="flex min-w-[28rem] flex-1 justify-end">
        <PageNumbers
          count={pageCount}
          page={page}
          onPageChange={onPage}
          label={t(messages.pagination)}
          previousLabel={t(messages.previous)}
          nextLabel={t(messages.next)}
          pageLabel={(number) => t(messages.pageNumber(number))}
          placeLabel={(number, count) => t(messages.place(number, count))}
        />
      </div>
    </div>
  );
}
