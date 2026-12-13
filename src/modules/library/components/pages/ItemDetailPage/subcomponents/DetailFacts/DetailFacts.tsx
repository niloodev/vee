import { useText } from "@/shared/i18n";

import { messages } from "./DetailFacts.messages";
import type { DetailFactsProps } from "./DetailFacts.types";

export function DetailFacts({ game }: DetailFactsProps) {
  const t = useText();
  const facts = [
    { label: t(messages.platform), value: game.platform },
    { label: t(messages.developer), value: game.developer },
    { label: t(messages.publisher), value: game.publisher },
  ];

  return (
    <dl className="grid grid-cols-3 gap-4">
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="mb-1.5 text-[10px] uppercase tracking-[0.14em] text-text-dim">
            {label}
          </dt>
          <dd className="truncate text-[13px] text-text-strong" title={value}>
            {value || t(messages.notSet)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
