"use client";

import { Alert, Button, Dialog, SearchField } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { EmptyState, ImageCropper } from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { useCoverSearch } from "./CoverSearch.hook";
import { messages } from "./CoverSearch.messages";
import type { CoverSearchProps } from "./CoverSearch.types";

export function CoverSearch(props: CoverSearchProps) {
  const { shape, onClose } = props;
  const t = useText();
  const {
    query,
    setQuery,
    options,
    isBusy,
    error,
    warning,
    status,
    canSearch,
    hasSources,
    hasTvmaze,
    readyNames,
    waitingNames,
    limits,
    pasted,
    search,
    browse,
    pick,
    usePasted: applyPasted,
  } = useCoverSearch(props);
  const isIcon = shape === "icon";

  return (
    <Dialog
      closeLabel={t(frogMessages.closeDialog)}
      open
      onOpenChange={whenClosed(onClose)}
      title={t(isIcon ? messages.iconDialog : messages.coverDialog)}
      size="lg"
      onPaste={pasted.handlePaste}
    >
      <div className="flex min-h-[340px] flex-col gap-4 p-5">
        <form onSubmit={search} className="flex items-end gap-2">
          <div className="flex-1">
            <SearchField
              label={t(messages.title)}
              data-autofocus
              maxLength={200}
              value={query}
              clearLabel={t(frogMessages.clear)}
              onValueChange={setQuery}
            />
          </div>
          {hasSources && (
            <Button type="submit" variant="primary" disabled={!canSearch}>
              {t(isBusy ? messages.loading : messages.search)}
            </Button>
          )}
        </form>

        <div className="flex items-center gap-3 rounded-md border border-border-default bg-surface-raised px-4 py-3">
          <p className="flex-1 text-[12px] text-text-body">
            {t(messages.googleHint)}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            icon={<Icon name="image" size={14} />}
            disabled={query.trim() === ""}
            onClick={browse}
          >
            {t(messages.google)}
          </Button>
        </div>

        <div className="flex flex-col gap-1 text-[11px] text-text-dim">
          {hasSources && <p>{t(messages.privacy(readyNames))}</p>}
          {waitingNames && <p>{t(messages.waiting(waitingNames))}</p>}
          {hasTvmaze && <p>{t(messages.credits)}</p>}
        </div>

        <p role="status" className="sr-only">
          {status && t(status)}
        </p>

        {error && <Alert tone="danger">{t(error)}</Alert>}
        {warning && <Alert tone="warning">{t(warning)}</Alert>}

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
                    className={`w-full rounded-sm border border-border-default transition-colors hover:border-accent ${
                      isIcon
                        ? "aspect-square object-contain"
                        : "aspect-[2/3] object-cover"
                    }`}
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
      {pasted.source && (
        <ImageCropper
          key={pasted.source}
          source={pasted.source}
          limits={limits}
          onCrop={applyPasted}
          onClose={pasted.close}
        />
      )}
    </Dialog>
  );
}
