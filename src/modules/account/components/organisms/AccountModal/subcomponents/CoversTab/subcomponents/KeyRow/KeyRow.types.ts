import type { CoverKeys, KeyedSource } from "@/core/models/covers";
import type { Message } from "@/shared/i18n";

export interface CoverKeyInfo {
  source: KeyedSource;
  field: keyof CoverKeys;
  name: string;
  about: Message;
  steps: Message[];
  maxLength: number;
  pattern?: RegExp;
}

export interface KeyRowProps {
  info: CoverKeyInfo;
  /** Keeps the open form in step with what was saved. */
  onSaved: (field: keyof CoverKeys, key: string) => void;
}
