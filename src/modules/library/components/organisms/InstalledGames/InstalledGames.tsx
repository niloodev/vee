"use client";

import { Alert, Button, Dialog, SearchField } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { EmptyState } from "@/shared/components/molecules";
import { frogMessages, useText } from "@/shared/i18n";
import { whenClosed } from "@/shared/utils";

import { useInstalledGames } from "./InstalledGames.hook";
import { messages } from "./InstalledGames.messages";
import type { InstalledGamesProps } from "./InstalledGames.types";

export function InstalledGames(props: InstalledGamesProps) {
  const { onClose } = props;
  const t = useText();
  const { list, query, setQuery, isEmpty, status, groups, retry, pick } =
    useInstalledGames(props);

  return (
    <Dialog
      closeLabel={t(frogMessages.closeDialog)}
      open
      onOpenChange={whenClosed(onClose)}
      title={t(messages.dialog)}
      size="md"
    >
      <div className="flex min-h-[380px] flex-col gap-4 p-5">
        <SearchField
          data-autofocus
          aria-label={t(messages.search)}
          placeholder={t(messages.search)}
          value={query}
          clearLabel={t(frogMessages.clear)}
          onValueChange={setQuery}
        />

        <p role="status" className="text-[12px] text-text-dim">
          {status && t(status)}
        </p>
        {list.status === "error" && (
          <div className="flex flex-col items-start gap-3">
            <Alert tone="danger">{t(list.error)}</Alert>
            <Button
              variant="secondary"
              size="sm"
              icon={<Icon name="refresh" size={14} />}
              onClick={retry}
            >
              {t(messages.retry)}
            </Button>
          </div>
        )}
        {isEmpty && (
          <EmptyState label={t(messages.none)} hint={t(messages.noneHint)} />
        )}

        {groups.map((group) => (
          <section key={group.source} aria-label={t(group.label)}>
            <h3 className="mb-2 text-[10px] uppercase tracking-[0.14em] text-text-dim">
              {t(group.label)}
            </h3>
            <ul className="flex flex-col overflow-hidden rounded-md border border-border-default">
              {group.games.map((game) => (
                <li
                  key={[game.program, game.args].join(" ")}
                  className="border-b border-border-default last:border-b-0"
                >
                  <button
                    type="button"
                    title={[game.name, game.program, game.args]
                      .join("\n")
                      .trim()}
                    onClick={() => pick(game)}
                    className="flex w-full cursor-pointer items-baseline gap-3 bg-surface-card px-3 py-2.5 text-left transition-colors hover:bg-surface-raised focus-visible:-outline-offset-2"
                  >
                    <span className="min-w-0 max-w-[65%] flex-none truncate text-[13px] text-text-strong">
                      {game.name}
                    </span>
                    <span
                      aria-hidden
                      className="min-w-0 flex-1 truncate text-right text-[11px] text-text-dim"
                    >
                      {[game.program, game.args].join(" ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Dialog>
  );
}
