import type { AppRelease, AvailableUpdate } from "@/core/models/updates";
import type { Message } from "@/shared/i18n";

export type UpdateState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "current" }
  | { status: "available"; update: AvailableUpdate }
  | { status: "downloading"; update: AvailableUpdate; percent: number | null }
  | { status: "installing"; update: AvailableUpdate }
  | { status: "failed"; error: Message; update: AvailableUpdate | null };

export interface UpdatesState {
  updates: {
    app: AppRelease | null;
    state: UpdateState;
    isDialogOpen: boolean;
  };
}

export interface UpdatesActions {
  setAppRelease: (app: AppRelease) => void;
  setUpdateState: (state: UpdateState) => void;
  setUpdateDialogOpen: (isOpen: boolean) => void;
}

export type UpdatesSlice = UpdatesState & UpdatesActions;
