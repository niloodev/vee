import * as React from 'react';

export interface RatingProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onChange'> {
  /** Current rating. */
  value?: number;
  /** Max stars. @default 5 */
  max?: number;
  /** When provided, the rating becomes interactive (click to set). */
  onChange?: (value: number) => void;
  /** Show the "n/max" numeric readout. @default true */
  showValue?: boolean;
  /** Star glyph size in px. @default 16 */
  size?: number;
}

/** Amber star rating: read-only display or interactive picker. */
export function Rating(props: RatingProps): JSX.Element;
