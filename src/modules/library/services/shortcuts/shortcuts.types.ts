import type { Pinned, ShortcutPlaces } from "@/core/models/shortcuts";
import type { Message } from "@/shared/i18n";

export type PlacesResult =
  { ok: true; places: ShortcutPlaces } | { ok: false; error: Message };

export type PinResult =
  | { ok: true; pinned: Pinned; places: ShortcutPlaces }
  | { ok: false; error: Message };
