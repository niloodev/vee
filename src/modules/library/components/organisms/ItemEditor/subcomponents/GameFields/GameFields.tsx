import type { IGameItem } from "@/core/models/items";
import { GAME_STATUSES, GAME_TYPES } from "@/core/models/items";
import { PathField } from "@/modules/library/components/molecules";
import { toOptions } from "@/modules/library/library.utils";
import { Input, Select } from "@/shared/components/atoms";

import type { GameFieldsProps } from "../../ItemEditor.types";

export function GameFields({ draft, change }: GameFieldsProps) {
  const isEmulated = draft.gameType === "Emulated";

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Type"
          options={toOptions(GAME_TYPES)}
          value={draft.gameType}
          onChange={(event) =>
            change({ gameType: event.target.value as IGameItem["gameType"] })
          }
        />
        <Select
          label="Status"
          options={toOptions(GAME_STATUSES)}
          value={draft.status}
          onChange={(event) =>
            change({ status: event.target.value as IGameItem["status"] })
          }
        />
        <Input
          label="Platform"
          maxLength={300}
          placeholder="PC, SNES, PS2…"
          value={draft.platform}
          onChange={(event) => change({ platform: event.target.value })}
        />
        <Input
          label="Developer"
          maxLength={300}
          value={draft.developer}
          onChange={(event) => change({ developer: event.target.value })}
        />
        <Input
          label="Publisher"
          maxLength={300}
          value={draft.publisher}
          onChange={(event) => change({ publisher: event.target.value })}
        />
      </div>
      {draft.status === "archived" ? (
        <p className="rounded-sm border border-dashed border-border-strong px-3 py-2.5 text-[12px] text-text-dim">
          Archived games do not keep a launcher. Set the status to Installed to
          add one.
        </p>
      ) : (
        <>
          {isEmulated && (
            <PathField
              label="Emulator"
              kind="program"
              value={draft.emulator}
              onChange={(emulator) => change({ emulator })}
              placeholder="Empty uses the default one in Settings"
            />
          )}
          <PathField
            label={isEmulated ? "ROM" : "Launcher"}
            kind={isEmulated ? "rom" : "program"}
            value={draft.launcher}
            onChange={(launcher) => change({ launcher })}
            placeholder={
              isEmulated
                ? "D:\\ROMs\\game.sfc"
                : "D:\\Games\\game.exe or steam://run/400"
            }
          />
          <Input
            label="Arguments"
            mono
            maxLength={2000}
            spellCheck={false}
            value={draft.launcherArgs}
            onChange={(event) => change({ launcherArgs: event.target.value })}
            placeholder={
              isEmulated ? '-L "cores\\snes9x_libretro.dll" "{rom}"' : ""
            }
            hint={
              isEmulated
                ? "{rom} is replaced by the ROM path. Empty uses the default in Settings"
                : "Optional"
            }
          />
        </>
      )}
    </>
  );
}
