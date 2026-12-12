import * as React from 'react';

export type MediaStatus = 'watching' | 'completed' | 'backlog' | 'dropped' | 'archived';

/** Game-library states. Vee tracks games with just two states. */
export type GameStatus = 'installed' | 'archived';

/** Any state Badge understands (media + game). */
export type ItemStatus = MediaStatus | GameStatus;

/**
 * Props for the uppercase status badge.
 *
 * @startingPoint section="Core" subtitle="Status badges & tags" viewport="700x340"
 */
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Preset media or game state: sets color + default label. */
  status?: ItemStatus;
  /** Override the accent color (CSS value). */
  color?: string;
  /** Show the leading status dot. @default true */
  dot?: boolean;
  /** Filled style instead of outlined. @default false */
  solid?: boolean;
  /** Custom label; falls back to the status label. */
  children?: React.ReactNode;
}

/**
 * Uppercase status badge: primary use is media states (Watching / Completed / …).
 */
export function Badge(props: BadgeProps): JSX.Element;
