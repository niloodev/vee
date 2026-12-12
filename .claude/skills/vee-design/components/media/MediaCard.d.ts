import * as React from 'react';
import type { MediaStatus } from '../core/Badge';

export type MediaType = 'Series' | 'Film' | 'Podcast' | 'Video series';

/**
 * Props for the library poster card.
 *
 * @startingPoint section="Media" subtitle="Library poster card" viewport="700x430"
 */
export interface MediaCardProps extends React.HTMLAttributes<HTMLElement> {
  /** Item title. */
  title: string;
  /** Media type: drives the accent color + glyph. @default "Series" */
  type?: MediaType;
  /** Current tracking state. @default "watching" */
  status?: MediaStatus;
  /** Cover image URL; falls back to a generated initials poster. */
  cover?: string;
  /** Progress numerator (episodes watched / minutes in). */
  value?: number;
  /** Progress denominator (total episodes / runtime). */
  total?: number;
  /** Unit appended to the progress readout (e.g. "eps", "min"). */
  unit?: string;
  /** Star rating (0-5). */
  rating?: number;
  /** Small meta line under the title (e.g. "S3 · E7"). */
  subtitle?: string;
  /** Show the progress bar when value/total are present. @default true */
  showProgress?: boolean;
}

/**
 * Library poster card: the core building block of the Vee dashboard grid.
 */
export function MediaCard(props: MediaCardProps): JSX.Element;
