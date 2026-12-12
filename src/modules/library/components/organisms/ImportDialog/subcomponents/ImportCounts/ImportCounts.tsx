import type { ImportCountsProps } from "./ImportCounts.types";

export function ImportCounts({ created, updated }: ImportCountsProps) {
  return (
    <dl className="grid grid-cols-2 gap-3">
      {[
        { label: "New", value: created },
        { label: "Updated", value: updated },
      ].map(({ label, value }) => (
        <div
          key={label}
          className="rounded-md border border-border-default bg-surface-raised p-4"
        >
          <dt className="text-[10px] uppercase tracking-[0.14em] text-text-dim">
            {label}
          </dt>
          <dd className="mt-1 font-pixel text-[32px] leading-none text-text-strong">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
