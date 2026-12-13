import { DescriptionList } from "@niloodev/frog-ui";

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
    <DescriptionList
      columns={3}
      direction="column"
      items={facts.map(({ label, value }) => ({
        label,
        value: value || t(messages.notSet),
      }))}
    />
  );
}
