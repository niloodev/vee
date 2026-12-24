import type { Message } from "@/shared/i18n";
import { message, untranslated } from "@/shared/i18n";

import type { NotesSection } from "./updates.types";

const SECTION_TITLES: Record<string, Message> = {
  Added: message("Added", "Novo"),
  Changed: message("Changed", "Mudou"),
  Fixed: message("Fixed", "Corrigido"),
  Removed: message("Removed", "Saiu"),
  Security: message("Security", "Segurança"),
  Deprecated: message("Deprecated", "Vai sair"),
};

const plain = (text: string) => text.replace(/\*\*|`/g, "").trim();

/** Turns the text of a CHANGELOG version into titled lists. The words are shown as they are, never as markup. */
export const toNotesSections = (notes: string): NotesSection[] => {
  const sections: NotesSection[] = [];
  let canContinue = false;

  for (const line of notes.split(/\r?\n/)) {
    const [, title] = /^#{2,4}\s+(.+)$/.exec(line) ?? [];
    const [, item] = /^\s*[-*]\s+(.+)$/.exec(line) ?? [];
    if (title) {
      const name = plain(title);
      const known = SECTION_TITLES[name];
      sections.push(
        known
          ? { title: known, items: [] }
          : { title: untranslated(name), lang: "en", items: [] },
      );
      canContinue = false;
    } else if (line.trim() === "") {
      canContinue = false;
    } else {
      if (sections.length === 0) sections.push({ title: null, items: [] });
      const { items } = sections[sections.length - 1];
      if (!item && canContinue) items.push(`${items.pop()} ${plain(line)}`);
      else items.push(plain(item ?? line));
      canContinue = true;
    }
  }

  return sections.filter(({ items }) => items.length > 0);
};
