import { Pagination as PageNumbers, SegmentedControl } from "@niloodev/frog-ui";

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
      <p className="text-[13px] text-text-dim">
        {t(messages.showing)}{" "}
        <span className="text-text-strong">
          {first}-{last}
        </span>{" "}
        {t(messages.of(total))}
      </p>

      <div className="flex flex-wrap items-center gap-[18px]">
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
