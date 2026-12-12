import { Button, Icon, ProgressBar } from "@/shared/components/atoms";

import type { ProgressPanelProps } from "./ProgressPanel.types";
import { describeProgress } from "./ProgressPanel.utils";

const MINUTE_STEPS = [-5, 5, 10];

export function ProgressPanel({
  item,
  onStepEpisodes,
  onStepMinutes,
  onFinish,
}: ProgressPanelProps) {
  const view = describeProgress(item);

  return (
    <section
      aria-label="Progress"
      className="mb-5 flex flex-col gap-5 rounded-md border border-border-default bg-surface-card p-[22px]"
    >
      {item.total > 0 ? (
        <ProgressBar
          label={view.heading}
          value={item.value}
          total={item.total}
          unit={item.unit}
        />
      ) : (
        <div className="flex items-baseline justify-between text-[11px]">
          <span className="uppercase tracking-wide text-text-dim">
            {view.heading}
          </span>
          <span className="text-text-strong">{view.openEnded}</span>
        </div>
      )}

      {!view.isFilm && !view.isDone && (
        <div className="flex items-center justify-between text-[12px] text-text-body">
          <span>
            Now on {view.noun} {item.value + 1}
          </span>
          <span>{view.position}</span>
        </div>
      )}

      {view.isArchived && (
        <p className="text-[12px] text-text-dim">
          Restore this title to track its progress.
        </p>
      )}

      {!view.isArchived && (
        <div className="flex flex-wrap items-center gap-2">
          {view.isFilm ? (
            <Button
              variant="primary"
              size="sm"
              icon={<Icon name="check" size={14} />}
              disabled={view.isDone && item.status === "completed"}
              onClick={onFinish}
            >
              Mark as watched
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
                {view.isDone
                  ? "All finished"
                  : `Finish ${view.noun} ${item.value + 1}`}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={item.value === 0 && item.epMinute === 0}
                onClick={() => onStepEpisodes(view.stepBack)}
              >
                Back one
              </Button>
            </>
          )}
          <div
            role="group"
            aria-label="Move by minutes"
            className="ml-auto flex gap-2"
          >
            {MINUTE_STEPS.map((minutes) => (
              <Button
                key={minutes}
                variant="secondary"
                size="sm"
                disabled={minutes > 0 && view.isDone}
                onClick={() => onStepMinutes(minutes)}
              >
                {minutes > 0 ? `+${minutes}m` : `${minutes}m`}
              </Button>
            ))}
          </div>
        </div>
      )}

      {view.footer && (
        <p className="text-[11px] text-text-dim">{view.footer}</p>
      )}
    </section>
  );
}
