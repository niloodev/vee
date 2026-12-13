import type { Message } from "@/shared/i18n";

export type ProgramImagesResult =
  { ok: true; icon: string; cover: string } | { ok: false; error: Message };
