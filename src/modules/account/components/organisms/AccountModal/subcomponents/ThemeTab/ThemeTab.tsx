import { Heading } from "@niloodev/frog-ui";

import { ColorField } from "@/shared/components/molecules";
import { useText } from "@/shared/i18n";

import { messages } from "./ThemeTab.messages";
import { GAMES_PRESETS, MEDIA_PRESETS } from "../../AccountModal.constants";
import type { ThemeTabProps } from "./ThemeTab.types";

export function ThemeTab({ draft, setAccent }: ThemeTabProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-4">
      <Heading level={3} size="sm">
        {t(messages.title)}
      </Heading>

      <ColorField
        isForText
        label={t(messages.media)}
        hint={t(messages.mediaHint)}
        value={draft.mediaColor}
        fallback={MEDIA_PRESETS[0].value}
        presets={MEDIA_PRESETS}
        onValueChange={(color) => setAccent("media", color)}
      />

      <ColorField
        isForText
        label={t(messages.games)}
        hint={t(messages.gamesHint)}
        value={draft.gamesColor}
        fallback={GAMES_PRESETS[0].value}
        presets={GAMES_PRESETS}
        onValueChange={(color) => setAccent("games", color)}
      />

      <p className="text-[11.5px] leading-relaxed text-text-dim">
        {t(messages.preview)}
      </p>
    </div>
  );
}
