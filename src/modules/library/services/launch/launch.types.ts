import type { IAccount } from "@/core/models/account";
import type { IGameItem } from "@/core/models/items";
import type { SaveItemProps } from "@/modules/library/services/items/items.types";

export interface LaunchProps extends Pick<SaveItemProps, "upsertItem"> {
  game: IGameItem;
  defaults: Pick<IAccount, "emulator" | "emulatorArgs">;
}
