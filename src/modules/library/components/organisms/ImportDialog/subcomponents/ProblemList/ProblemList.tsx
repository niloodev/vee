import { Alert } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./ProblemList.messages";
import type { ProblemListProps } from "./ProblemList.types";

const VISIBLE = 5;

export function ProblemList({ title, names }: ProblemListProps) {
  const t = useText();
  if (names.length === 0) return null;
  const hidden = names.length - VISIBLE;

  return (
    <div>
      <Alert tone="danger">
        {title}: {names.length}
      </Alert>
      <ul className="mt-2 list-disc pl-6 text-[12px]">
        {names.slice(0, VISIBLE).map((name, index) => (
          <li key={index} className="break-words">
            {t(name)}
          </li>
        ))}
        {hidden > 0 && <li>{t(messages.more(hidden))}</li>}
      </ul>
    </div>
  );
}
