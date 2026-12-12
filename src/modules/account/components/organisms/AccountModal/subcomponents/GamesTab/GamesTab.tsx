import { PathField } from "@/modules/library/components/molecules";
import { Input } from "@/shared/components/atoms";

import type { AccountTabProps } from "../../AccountModal.types";
import { SectionLabel } from "../SectionLabel";

export function GamesTab({ draft, setField }: AccountTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <SectionLabel>Default emulator</SectionLabel>
      <p className="text-[12px] leading-relaxed text-text-dim">
        Emulated games use this program, unless the game has its own. Native
        games run their executable directly.
      </p>
      <PathField
        label="Emulator"
        kind="program"
        value={draft.emulator}
        onChange={(emulator) => setField("emulator", emulator)}
        placeholder="C:\RetroArch\retroarch.exe"
      />
      <Input
        label="Arguments"
        mono
        maxLength={2000}
        spellCheck={false}
        value={draft.emulatorArgs}
        onChange={(event) => setField("emulatorArgs", event.target.value)}
        placeholder='"{rom}"'
        hint="{rom} is replaced by the ROM path. RetroArch needs a core for each console, so set it in each game"
      />
    </div>
  );
}
