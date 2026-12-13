import { useText } from "@/shared/i18n";

import { messages } from "./ThemeTab.messages";
import { GAMES_PRESETS, MEDIA_PRESETS } from "../../AccountModal.constants";
import { SectionLabel } from "../SectionLabel";
import { AccentPicker } from "./subcomponents";
import type { ThemeTabProps } from "./ThemeTab.types";

export function ThemeTab({ draft, setAccent }: ThemeTabProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-4">
      <SectionLabel>{t(messages.title)}</SectionLabel>

      <AccentPicker
        label={t(messages.media)}
        hint={t(messages.mediaHint)}
        value={draft.mediaColor}
        fallback={MEDIA_PRESETS[0]}
        presets={MEDIA_PRESETS}
        onPick={(color) => setAccent("media", color)}
        onReset={() => setAccent("media", "")}
      />

      <AccentPicker
        label={t(messages.games)}
        hint={t(messages.gamesHint)}
        value={draft.gamesColor}
        fallback={GAMES_PRESETS[0]}
        presets={GAMES_PRESETS}
        onPick={(color) => setAccent("games", color)}
        onReset={() => setAccent("games", "")}
      />

      <p className="text-[11.5px] leading-relaxed text-text-dim">
        {t(messages.preview)}
      </p>
    </div>
  );
}
