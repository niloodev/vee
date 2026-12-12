import type { IGameItem } from "@/core/models/items";
import { GAME_STATUSES, GAME_TYPES } from "@/core/models/items";
import { toOptions } from "@/modules/library/library.utils";
import { Input, Select } from "@/shared/components/atoms";

import type { GameFieldsProps } from "../../ItemEditor.types";

export function GameFields({ draft, change }: GameFieldsProps) {
  return (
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
  );
}
