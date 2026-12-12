import { IconButton } from "@/shared/components/atoms";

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
  return (
    <nav
      aria-label="Pagination"
      className="mt-[26px] flex flex-wrap items-center justify-between gap-4 font-mono"
    >
      <span className="text-[11.5px] text-text-dim">
        Showing{" "}
        <span className="text-text-strong">
          {first}-{last}
        </span>{" "}
        of {total}
      </span>

      <div className="flex flex-wrap items-center gap-[18px]">
        <div
          role="group"
          aria-label="Items per page"
          className="flex items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.14em] text-text-faint">
            Per page
          </span>
          <div className="flex overflow-hidden rounded-sm border border-border-strong">
            {pageSizes.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={size === pageSize}
                onClick={() => onPageSize(size)}
                className={`cursor-pointer px-3 py-1.5 text-[12px] focus-visible:-outline-offset-2 ${
                  size === pageSize
                    ? "bg-accent font-bold text-accent-on"
                    : "bg-surface-raised text-text-body hover:text-text-strong"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <IconButton
            icon="chevronLeft"
            label="Previous page"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
          />
          <span className="whitespace-nowrap text-[12px] text-text-body">
            Page <span className="text-text-strong">{page}</span> / {pageCount}
          </span>
          <IconButton
            icon="chevronRight"
            label="Next page"
            disabled={page >= pageCount}
            onClick={() => onPage(page + 1)}
          />
        </div>
      </div>
    </nav>
  );
}
