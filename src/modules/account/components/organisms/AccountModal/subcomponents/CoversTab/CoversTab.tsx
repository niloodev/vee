import { Input } from "@/shared/components/atoms";

import type { AccountTabProps } from "../../AccountModal.types";
import { SectionLabel } from "../SectionLabel";

export function CoversTab({ draft, setField }: AccountTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <SectionLabel>Cover search</SectionLabel>
      <p className="text-[12px] leading-relaxed text-text-dim">
        Vee goes online only when you search for a cover. Each service needs a
        free key of your own, stored only on this machine.
      </p>
      <Input
        label="TMDB read access token, for films and series"
        type="password"
        autoComplete="off"
        mono
        maxLength={2000}
        value={draft.tmdbToken}
        onChange={(event) => setField("tmdbToken", event.target.value)}
        hint="Get it at themoviedb.org/settings/api, under API Read Access Token"
      />
      <Input
        label="SteamGridDB key, for games"
        type="password"
        autoComplete="off"
        mono
        maxLength={200}
        value={draft.steamGridDbKey}
        onChange={(event) => setField("steamGridDbKey", event.target.value)}
        hint="Get it at steamgriddb.com/profile/preferences/api"
      />

      <SectionLabel>Credits</SectionLabel>
      <div className="flex items-center gap-4">
        <img src="/tmdb.svg" alt="TMDB" className="h-[14px] flex-none" />
        <p className="text-[11px] leading-relaxed text-text-dim">
          This product uses the TMDB API but is not endorsed or certified by
          TMDB. Game covers come from SteamGridDB.
        </p>
      </div>
    </div>
  );
}
