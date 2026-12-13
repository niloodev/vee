import { Input } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages, TMDB_NOTICE } from "./CoversTab.messages";
import type { AccountTabProps } from "../../AccountModal.types";
import { SectionLabel } from "../SectionLabel";

export function CoversTab({ draft, setField }: AccountTabProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-4">
      <SectionLabel>{t(messages.search)}</SectionLabel>
      <p className="text-[12px] leading-relaxed text-text-dim">
        {t(messages.about)}
      </p>
      <Input
        label={t(messages.tmdb)}
        type="password"
        autoComplete="off"
        mono
        maxLength={2000}
        value={draft.tmdbToken}
        onChange={(event) => setField("tmdbToken", event.target.value)}
        hint={t(messages.tmdbHint)}
      />
      <Input
        label={t(messages.grid)}
        type="password"
        autoComplete="off"
        mono
        maxLength={200}
        value={draft.steamGridDbKey}
        onChange={(event) => setField("steamGridDbKey", event.target.value)}
        hint={t(messages.gridHint)}
      />

      <SectionLabel>{t(messages.credits)}</SectionLabel>
      <div className="flex items-center gap-4">
        <img src="/tmdb.svg" alt="TMDB" className="h-[14px] flex-none" />
        <p className="text-[11px] leading-relaxed text-text-dim">
          <span lang="en">{TMDB_NOTICE}</span> {t(messages.sources)}
        </p>
      </div>
    </div>
  );
}
