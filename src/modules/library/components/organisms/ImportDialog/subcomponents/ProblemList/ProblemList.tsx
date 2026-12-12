import { Alert } from "@/shared/components/atoms";

import type { ProblemListProps } from "./ProblemList.types";

const VISIBLE = 5;

export function ProblemList({ title, names }: ProblemListProps) {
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
            {name}
          </li>
        ))}
        {hidden > 0 && <li>and {hidden} more</li>}
      </ul>
    </div>
  );
}
