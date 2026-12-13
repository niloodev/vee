import { PathField } from "@/modules/library/components/molecules";
import { Input } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./GamesTab.messages";
import type { AccountTabProps } from "../../AccountModal.types";
import { SectionLabel } from "../SectionLabel";

export function GamesTab({ draft, setField }: AccountTabProps) {
  const t = useText();

  return (
    <div className="flex flex-col gap-4">
      <SectionLabel>{t(messages.title)}</SectionLabel>
      <p className="text-[12px] leading-relaxed text-text-dim">
        {t(messages.about)}
      </p>
      <PathField
        label={t(messages.emulator)}
        kind="program"
        value={draft.emulator}
        onChange={(emulator) => setField("emulator", emulator)}
        placeholder="C:\RetroArch\retroarch.exe"
      />
      <Input
        label={t(messages.args)}
        mono
        maxLength={2000}
        spellCheck={false}
        value={draft.emulatorArgs}
        onChange={(event) => setField("emulatorArgs", event.target.value)}
        placeholder='"{rom}"'
        hint={t(messages.argsHint)}
      />
    </div>
  );
}
