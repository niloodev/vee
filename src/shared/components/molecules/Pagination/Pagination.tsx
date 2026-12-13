import { IconButton, Tooltip } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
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
    <nav
      aria-label={t(messages.pagination)}
      className="mt-[26px] flex flex-wrap items-center justify-between gap-4 font-mono"
    >
      <span className="text-[11.5px] text-text-dim">
        {t(messages.showing)}{" "}
        <span className="text-text-strong">
          {first}-{last}
        </span>{" "}
        {t(messages.of(total))}
      </span>

      <div className="flex flex-wrap items-center gap-[18px]">
        <div
          role="group"
          aria-label={t(messages.itemsPerPage)}
          className="flex items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.14em] text-text-dim">
            {t(messages.perPage)}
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
          <Tooltip content={t(messages.previous)}>
            <IconButton
              variant="outline"
              icon={<Icon name="chevronLeft" size={15} />}
              label={t(messages.previous)}
              disabled={page <= 1}
              onClick={() => onPage(page - 1)}
            />
          </Tooltip>
          <span className="whitespace-nowrap text-[12px] text-text-body">
            {t(messages.page)} <span className="text-text-strong">{page}</span>{" "}
            / {pageCount}
          </span>
          <Tooltip content={t(messages.next)}>
            <IconButton
              variant="outline"
              icon={<Icon name="chevronRight" size={15} />}
              label={t(messages.next)}
              disabled={page >= pageCount}
              onClick={() => onPage(page + 1)}
            />
          </Tooltip>
        </div>
      </div>
    </nav>
  );
}
