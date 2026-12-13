import { Alert } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import { contrast, focusSibling } from "@/shared/utils";

import { COLOR_NAMES, messages } from "./ColorPicker.messages";
import type { ColorPickerProps } from "./ColorPicker.types";

const CARD_COLOR = "#14171d";
const MIN_CONTRAST = 4.5;

export function ColorPicker({
  label,
  hint,
  value,
  fallback,
  presets,
  isForText = false,
  onPick,
  onReset,
}: ColorPickerProps) {
  const t = useText();
  const current = value || fallback || "";
  const isHardToRead =
    isForText && contrast(current, CARD_COLOR) < MIN_CONTRAST;

  return (
    <div className="flex flex-col gap-4 rounded-md border border-border-default bg-surface-raised p-4">
      <div className="flex items-center gap-3">
        <span
          className="h-11 w-11 flex-none rounded-sm border border-border-strong"
          style={{
            background: current || undefined,
            boxShadow: current
              ? `0 0 14px color-mix(in srgb, ${current} 45%, transparent)`
              : undefined,
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="text-[13px] text-text-strong">{label}</div>
          <div className="mt-0.5 text-[11px] leading-relaxed text-text-dim">
            {hint}
          </div>
        </div>
        <code className="flex-none rounded-sm border border-border-strong bg-surface-well px-2 py-1 font-mono text-[12px] uppercase text-text-body">
          {current || t(messages.none)}
        </code>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {presets.map((color) => {
          const on = current.toLowerCase() === color.toLowerCase();
          const name = COLOR_NAMES[color];
          return (
            <button
              key={color}
              type="button"
              title={color}
              aria-label={`${label}: ${name ? t(name) : color}`}
              aria-pressed={on}
              onClick={() => onPick(color)}
              className="h-[26px] w-[26px] flex-none cursor-pointer rounded-full p-0"
              style={{
                background: color,
                border: `2px solid ${on ? "var(--text-strong)" : "var(--vee-line)"}`,
                boxShadow: on
                  ? `0 0 0 2px var(--vee-bg), 0 0 10px color-mix(in srgb, ${color} 55%, transparent)`
                  : "none",
              }}
            />
          );
        })}

        <label className="relative grid h-[26px] w-[26px] flex-none cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent border-border-strong text-text-dim">
          <Icon name="plus" size={13} />
          <input
            type="color"
            aria-label={t(messages.custom(label))}
            value={current || presets[0]}
            onChange={(event) => onPick(event.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>

        {value && (
          <button
            type="button"
            aria-label={t(
              fallback
                ? messages.defaultLabel(label)
                : messages.clearLabel(label),
            )}
            onClick={(event) => {
              focusSibling(event);
              onReset();
            }}
            className="ml-auto inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-link"
          >
            <Icon name="refresh" size={12} />{" "}
            {t(fallback ? messages.default : messages.clear)}
          </button>
        )}
      </div>
      {isHardToRead && <Alert tone="warning">{t(messages.tooDark)}</Alert>}
    </div>
  );
}
