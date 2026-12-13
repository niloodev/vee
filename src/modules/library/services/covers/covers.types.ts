import type { CoverCandidate } from "@/core/models/covers";
import type { Message } from "@/shared/i18n";

export interface CoverOption extends CoverCandidate {
  preview: string;
}

export type FindCoversResult =
  | { ok: true; options: CoverOption[]; warning?: Message }
  | { ok: false; error: Message };

export type CoverResult =
  { ok: true; cover: string } | { ok: false; error: Message };
