import type { AppRelease, AvailableUpdate } from "@/core/models/updates";
import type { UpdateState } from "@/modules/updates/store/updatesSlice";
import type { Message } from "@/shared/i18n";

export type UpdateCheck =
  { ok: true; update: AvailableUpdate | null } | { ok: false; error: Message };

export type AppReleaseResult =
  { ok: true; app: AppRelease } | { ok: false; error: Message };

export type OpenReleasesResult = { ok: true } | { ok: false; error: Message };

export interface InstallUpdateProps {
  update: AvailableUpdate;
  setUpdateState: (state: UpdateState) => void;
}
