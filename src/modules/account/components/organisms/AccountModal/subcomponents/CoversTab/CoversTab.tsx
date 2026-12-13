import { Heading, PasswordInput } from "@niloodev/frog-ui";

import { frogMessages, useText } from "@/shared/i18n";

import { messages, TMDB_NOTICE } from "./CoversTab.messages";
import type { AccountTabProps } from "../../AccountModal.types";

export function CoversTab({ draft, setField }: AccountTabProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-4">
      <Heading level={3} size="sm">
        {t(messages.search)}
      </Heading>
      <p className="text-[12px] leading-relaxed text-text-dim">
        {t(messages.about)}
      </p>
      <PasswordInput
        label={t(messages.tmdb)}
        revealLabel={t(frogMessages.reveal)}
        capsLockLabel={t(frogMessages.capsLock)}
        autoComplete="off"
        maxLength={2000}
        value={draft.tmdbToken}
        onChange={(event) => setField("tmdbToken", event.target.value)}
        hint={t(messages.tmdbHint)}
      />
      <PasswordInput
        label={t(messages.grid)}
        revealLabel={t(frogMessages.reveal)}
        capsLockLabel={t(frogMessages.capsLock)}
        autoComplete="off"
        maxLength={200}
        value={draft.steamGridDbKey}
        onChange={(event) => setField("steamGridDbKey", event.target.value)}
        hint={t(messages.gridHint)}
      />

      <Heading level={3} size="sm">
        {t(messages.credits)}
      </Heading>
      <div className="flex items-center gap-4">
        <img src="/tmdb.svg" alt="TMDB" className="h-[14px] flex-none" />
        <p className="text-[11px] leading-relaxed text-text-dim">
          <span lang="en">{TMDB_NOTICE}</span> {t(messages.sources)}
        </p>
      </div>
    </div>
  );
}
