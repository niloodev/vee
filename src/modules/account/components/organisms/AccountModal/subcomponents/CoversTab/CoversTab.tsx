import { Heading } from "@niloodev/frog-ui";

import { useText } from "@/shared/i18n";

import { messages, TMDB_NOTICE } from "./CoversTab.messages";
import { COVER_KEYS } from "./CoversTab.constants";
import type { CoversTabProps } from "./CoversTab.types";
import { KeyRow } from "./subcomponents";

export function CoversTab({ setField }: CoversTabProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-4">
      <Heading level={3} size="sm">
        {t(messages.search)}
      </Heading>
      <p className="text-[12px] leading-relaxed text-text-dim">
        {t(messages.about)}
      </p>
      {COVER_KEYS.map((info) => (
        <KeyRow key={info.source} info={info} onSaved={setField} />
      ))}

      <Heading level={3} size="sm">
        {t(messages.credits)}
      </Heading>
      <div className="flex items-center gap-4">
        <img src="/tmdb.svg" alt="TMDB" className="h-[14px] flex-none" />
        <p className="text-[12px] leading-relaxed text-text-dim">
          <span lang="en">{TMDB_NOTICE}</span> {t(messages.sources)}
        </p>
      </div>
    </div>
  );
}
