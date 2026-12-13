"use client";

import { Alert, Button, ColorPicker } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";
import { focusFirstInput } from "@/shared/utils";

import { useColorField } from "./ColorField.hook";
import { messages } from "./ColorField.messages";
import type { ColorFieldProps } from "./ColorField.types";

/** The ColorPicker of frog-ui, with a way back to the default and a warning for text that would be hard to read. */
export function ColorField({
  label,
  hint,
  value,
  fallback,
  presets,
  isForText,
  onValueChange,
}: ColorFieldProps) {
  const t = useText();
  const { isHardToRead } = useColorField({ value, fallback, isForText });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <ColorPicker
            label={label}
            hint={hint}
            value={value}
            placeholder={fallback}
            swatches={presets}
            onValueChange={onValueChange}
            openLabel={t(messages.open(label))}
            dialogLabel={t(messages.colors)}
            invalidLabel={t(messages.invalid)}
            panelLabels={{
              shade: t(messages.shade),
              shadeValue: (saturation, brightness) =>
                t(messages.shadeValue(saturation, brightness)),
              hue: t(messages.hue),
              swatches: t(messages.swatches),
              eyeDropper: t(messages.eyeDropper),
            }}
          />
        </div>
        {value && (
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon name="refresh" size={13} />}
            aria-label={t(
              fallback
                ? messages.defaultLabel(label)
                : messages.clearLabel(label),
            )}
            onClick={(event) => {
              focusFirstInput(event);
              onValueChange("");
            }}
          >
            {t(fallback ? messages.default : messages.clear)}
          </Button>
        )}
      </div>
      {isHardToRead && <Alert tone="warning">{t(messages.tooDark)}</Alert>}
    </div>
  );
}
