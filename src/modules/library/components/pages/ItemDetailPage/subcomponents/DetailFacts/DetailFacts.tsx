import type { DetailFactsProps } from "./DetailFacts.types";

export function DetailFacts({ game }: DetailFactsProps) {
  const facts = [
    { label: "Platform", value: game.platform },
    { label: "Developer", value: game.developer },
    { label: "Publisher", value: game.publisher },
  ];

  return (
    <dl className="grid grid-cols-3 gap-4">
      {facts.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <dt className="mb-1.5 text-[10px] uppercase tracking-[0.14em] text-text-dim">
            {label}
          </dt>
          <dd className="truncate text-[13px] text-text-strong" title={value}>
            {value || "Not set"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
