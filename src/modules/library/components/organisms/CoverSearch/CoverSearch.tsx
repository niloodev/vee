"use client";

import { Alert, Button, Icon, Input } from "@/shared/components/atoms";
import { Dialog, EmptyState } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./CoverSearch.messages";
import { useCoverSearch } from "./CoverSearch.hook";
import type { CoverSearchProps } from "./CoverSearch.types";

export function CoverSearch(props: CoverSearchProps) {
  const t = useText();
  const { kind, onClose } = props;
  const { query, setQuery, options, isBusy, error, search, pick } =
    useCoverSearch(props);
  const source = kind === "game" ? "SteamGridDB" : "TMDB";

  return (
    <Dialog
      open
      onClose={onClose}
      title="search-covers.sh"
      label={t(messages.dialog)}
      width={720}
    >
      <div className="flex min-h-[340px] flex-col gap-4 p-5">
        <form onSubmit={search} className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label={t(messages.title)}
              data-autofocus
              maxLength={200}
              prefix={<Icon name="search" size={14} />}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={isBusy || query.trim() === ""}
          >
            {t(isBusy ? messages.loading : messages.search)}
          </Button>
        </form>
        <p className="text-[11px] text-text-dim">
          {t(messages.privacy(source))}
        </p>

        {error && <Alert tone="danger">{t(error)}</Alert>}

        {options?.length === 0 && !error && (
          <EmptyState label={t(messages.none)} hint={t(messages.noneHint)} />
        )}

        {options && options.length > 0 && (
          <ul
            aria-label={t(messages.found)}
            aria-busy={isBusy}
            className="grid grid-cols-6 gap-3"
          >
            {options.map((option) => (
              <li key={option.id}>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => pick(option)}
                  className="flex w-full cursor-pointer flex-col gap-1.5 text-left disabled:cursor-wait disabled:opacity-60"
                >
                  <img
                    src={option.preview}
                    alt=""
                    className="aspect-[2/3] w-full rounded-sm border border-border-default object-cover transition-colors hover:border-accent"
                  />
                  <span className="line-clamp-2 text-[11px] leading-snug text-text-body">
                    {option.title}
                    {option.year && ` (${option.year})`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Dialog>
  );
}
