import { InstalledButton } from "@/modules/library/components/organisms/InstalledButton";
import type { IGameItem } from "@/core/models/items";
import { GAME_STATUSES, GAME_TYPES } from "@/core/models/items";
import { PathField } from "@/modules/library/components/molecules";
import { TYPE_LABELS } from "@/modules/library/library.messages";
import { toOptions } from "@/modules/library/library.utils";
import { Input, Select, STATUS_LABELS } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./GameFields.messages";
import type { GameFieldsProps } from "../../ItemEditor.types";

export function GameFields({ draft, change, onPickProgram }: GameFieldsProps) {
  const t = useText();
  const isEmulated = draft.gameType === "Emulated";

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Select
          label={t(messages.type)}
          options={toOptions(GAME_TYPES, TYPE_LABELS, t)}
          value={draft.gameType}
          onChange={(event) =>
            change({ gameType: event.target.value as IGameItem["gameType"] })
          }
        />
        <Select
          label={t(messages.status)}
          options={toOptions(GAME_STATUSES, STATUS_LABELS, t)}
          value={draft.status}
          onChange={(event) =>
            change({ status: event.target.value as IGameItem["status"] })
          }
        />
        <Input
          label={t(messages.platform)}
          maxLength={300}
          placeholder="PC, SNES, PS2…"
          value={draft.platform}
          onChange={(event) => change({ platform: event.target.value })}
        />
        <Input
          label={t(messages.developer)}
          maxLength={300}
          value={draft.developer}
          onChange={(event) => change({ developer: event.target.value })}
        />
        <Input
          label={t(messages.publisher)}
          maxLength={300}
          value={draft.publisher}
          onChange={(event) => change({ publisher: event.target.value })}
        />
      </div>
      {draft.status === "archived" ? (
        <p className="rounded-sm border border-dashed border-border-strong px-3 py-2.5 text-[12px] text-text-dim">
          {t(messages.archived)}
        </p>
      ) : (
        <>
          {isEmulated ? (
            <PathField
              label={t(messages.emulator)}
              kind="program"
              value={draft.emulator}
              onChange={(emulator) => change({ emulator })}
              placeholder={t(messages.emulatorHint)}
            />
          ) : (
            <div>
              <InstalledButton onPick={onPickProgram} />
            </div>
          )}
          <PathField
            label={t(isEmulated ? messages.rom : messages.launcher)}
            kind={isEmulated ? "rom" : "program"}
            value={draft.launcher}
            onChange={(launcher) => change({ launcher })}
            onPickProgram={onPickProgram}
            placeholder={
              isEmulated ? "D:\\ROMs\\game.sfc" : t(messages.launcherExample)
            }
          />
          <Input
            label={t(messages.args)}
            mono
            maxLength={2000}
            spellCheck={false}
            value={draft.launcherArgs}
            onChange={(event) => change({ launcherArgs: event.target.value })}
            placeholder={
              isEmulated ? '-L "cores\\snes9x_libretro.dll" "{rom}"' : ""
            }
            hint={isEmulated ? t(messages.argsHint) : t(messages.optional)}
          />
        </>
      )}
    </>
  );
}
