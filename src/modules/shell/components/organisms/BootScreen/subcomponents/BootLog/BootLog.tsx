import { useText } from "@/shared/i18n";

import type { BootLogProps } from "./BootLog.types";

export function BootLog({ lines, complete }: BootLogProps) {
  const t = useText();

  return (
    <div className="min-h-[156px] text-[12px] leading-[1.85]">
      {lines.map((line, index) => {
        const isLast = index === lines.length - 1;
        const highlight = line.ready || line.ok;

        return (
          <div
            key={index}
            className={`flex items-baseline motion-safe:animate-boot-line ${
              highlight ? "text-accent-text" : "text-text-dim"
            }`}
          >
            <span
              className={`mr-2 ${highlight ? "text-accent-text" : "text-text-dim"}`}
            >
              {">"}
            </span>
            <span className="whitespace-pre">
              {t(line.label)}
              {line.dots}
            </span>
            {line.ok && (
              <span className="ml-auto font-bold text-accent-text">ok</span>
            )}
            {isLast && (complete || line.ready) && (
              <span className="ml-1 text-accent-text motion-safe:animate-blink">
                _
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
