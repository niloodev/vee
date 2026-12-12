import type { TextareaProps } from "./Textarea.types";

export function Textarea({ label, className, ...props }: TextareaProps) {
  return (
    <label className="flex flex-col gap-2">
      {label && (
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-dim">
          {label}
        </span>
      )}
      <textarea
        className={`w-full resize-y rounded-sm border border-border-default bg-surface-well px-3 py-[9px] font-mono text-[13px] leading-relaxed text-text-strong outline-none transition-colors placeholder:text-text-faint focus:border-accent-dim focus:shadow-[0_0_0_3px_var(--vee-accent-glow)] ${className ?? ""}`}
        {...props}
      />
    </label>
  );
}
