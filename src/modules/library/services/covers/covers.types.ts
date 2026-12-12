import type { CoverCandidate } from "@/core/models/covers";

export interface CoverOption extends CoverCandidate {
  preview: string;
}

export type FindCoversResult =
  { ok: true; options: CoverOption[] } | { ok: false; error: string };

export type CoverResult =
  { ok: true; cover: string } | { ok: false; error: string };
