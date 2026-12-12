import * as React from 'react';

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current progress (e.g. episodes watched). */
  value?: number;
  /** Total (e.g. total episodes). @default 100 */
  total?: number;
  /** Uppercase label on the left. @default "Progress" */
  label?: string;
  /** Show the "x / y · z%" readout. @default true */
  showCount?: boolean;
  /** Unit appended to the count (e.g. "eps", "min"). */
  unit?: string;
  /** Segmented (per-episode ticks) instead of a continuous bar. @default false */
  segmented?: boolean;
  /** Cap on segments rendered when segmented. @default 24 */
  maxSegments?: number;
}

/** Episode/chapter progress bar; turns cyan when complete. */
export function ProgressBar(props: ProgressBarProps): JSX.Element;
