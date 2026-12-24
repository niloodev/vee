import { Button, ProgressBar, Text } from "@niloodev/frog-ui";

import { describeProgress } from "@/modules/library/rules";
import { Icon } from "@/shared/components/atoms";
import { useText } from "@/shared/i18n";

import { messages } from "./ProgressPanel.messages";
import type { ProgressPanelProps } from "./ProgressPanel.types";

const MINUTE_STEPS = [-5, 5, 10];

export function ProgressPanel({
  item,
  onStepEpisodes,
  onStepMinutes,
  onFinish,
}: ProgressPanelProps) {
  const t = useText();
  const view = describeProgress(item);

  return (
    <section
      aria-label={t(messages.progress)}
      className="mb-5 flex flex-col gap-5 rounded-md border border-border-default bg-surface-card p-[22px]"
    >
      {view.bar ? (
        <ProgressBar
          label={t(view.heading)}
          value={view.bar.value}
          max={view.bar.max}
          valueText={t(view.bar.text)}
        />
      ) : view.isFilm ? (
        <div className="flex items-baseline justify-between gap-3">
          <Text as="span" size="sm" color="dim">
            {t(view.heading)}
          </Text>
          <Text as="span" size="sm" color="strong">
            {t(view.openEnded)}
          </Text>
        </div>
      ) : (
        <ProgressBar
          label={t(view.heading)}
          ongoing
          valueText={t(view.openEnded)}
        />
      )}

      {!view.isFilm && !view.isDone && (
        <div className="flex items-center justify-between text-[12px] text-text-body">
          <span>{t(view.noun.nowOn(item.value + 1))}</span>
          <span>{t(view.position)}</span>
        </div>
      )}

      {view.isArchived && (
        <p className="text-[12px] text-text-dim">{t(messages.restoreFirst)}</p>
      )}

      {!view.isArchived && (
        <div className="flex flex-wrap items-center gap-2">
          {view.isFilm ? (
            <Button
              variant="primary"
              size="sm"
              icon={<Icon name="check" size={14} />}
              disabled={view.isWatched}
              onClick={onFinish}
            >
              {t(messages.markWatched)}
            </Button>
          ) : (
            <>
              <Button
                variant="primary"
                size="sm"
                icon={<Icon name="check" size={14} />}
                disabled={view.isDone}
                onClick={() => onStepEpisodes(1)}
              >
                {t(
                  view.isDone
                    ? messages.allFinished
                    : view.noun.finish(item.value + 1),
                )}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={view.isAtStart}
                onClick={() => onStepEpisodes(view.stepBack)}
              >
                {t(messages.backOne)}
              </Button>
            </>
          )}
          <div
            role="group"
            aria-label={t(messages.moveByMinutes)}
            className="ml-auto flex gap-2"
          >
            {MINUTE_STEPS.map((minutes) => (
              <Button
                key={minutes}
                variant="secondary"
                size="sm"
                disabled={minutes > 0 ? view.isDone : view.isAtStart}
                onClick={() => onStepMinutes(minutes)}
              >
                {minutes > 0 ? `+${minutes}m` : `${minutes}m`}
              </Button>
            ))}
          </div>
        </div>
      )}

      {view.footer && (
        <p className="text-[12px] text-text-dim">{t(view.footer)}</p>
      )}
    </section>
  );
}
