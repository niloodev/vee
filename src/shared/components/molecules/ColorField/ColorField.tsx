"use client";

import { Alert, ColorPicker, IconButton, Tooltip } from "@niloodev/frog-ui";

import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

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
  const { inputRef, swatches, reset, resetLabel, resetHint, isHardToRead } =
    useColorField({
      label,
      value,
      fallback,
      presets,
      isForText,
      onValueChange,
    });

  return (
    <div className="flex flex-col gap-2">
      <ColorPicker
        ref={inputRef}
        label={label}
        hint={hint}
        value={value}
        placeholder={fallback ?? t(messages.noColor)}
        swatches={swatches}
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
        suffix={
          <Tooltip content={t(resetHint)}>
            <IconButton
              disabled={!value}
              variant="ghost"
              size="sm"
              icon={<Icon name={fallback ? "undo" : "x"} size={14} />}
              label={t(resetLabel)}
              onClick={reset}
            />
          </Tooltip>
        }
      />
      <div aria-live="polite">
        {isHardToRead && (
          <Alert tone="warning" role="none">
            {t(messages.tooDark)}
          </Alert>
        )}
      </div>
    </div>
  );
}
