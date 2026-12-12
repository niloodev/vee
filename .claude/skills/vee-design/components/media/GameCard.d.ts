import * as React from 'react';
import type { GameStatus } from '../core/Badge';

/** How a game runs locally. Drives the type accent + library filter. */
export type GameType = 'Native' | 'Emulated';

/**
 * Props for the game library card.
 *
 * @startingPoint section="Media" subtitle="Game library card" viewport="700x430"
 */
export interface GameCardProps extends React.HTMLAttributes<HTMLElement> {
  /** Game title. */
  title: string;
  /** Cover art URL; falls back to a generated initials poster. */
  cover?: string;
  /** Square launcher icon URL; falls back to initials. */
  icon?: string;
  /** Library state: Vee tracks games as installed or archived. @default "installed" */
  status?: GameStatus;
  /** Platform label (e.g. "PC", "SNES", "N64"). */
  platform?: string;
  /** How the game runs locally: a normal executable, or a ROM via an emulator. @default "Native" */
  gameType?: GameType;
  /** Release year. */
  year?: number;
  /** Genre tags shown on the card (first two displayed). */
  genres?: string[];
  /** Star rating (0-5). */
  rating?: number;
  /** Whether a launcher link is set (installed games can show a "Ready" cue). @default false */
  hasLauncher?: boolean;
}

/**
 * Game library card: the GAMES-domain counterpart to MediaCard. Same poster
 * silhouette so games and media sit harmoniously in one grid, distinguished by
 * the violet game accent, a launcher icon chip, and an installed/ready cue.
 */
export function GameCard(props: GameCardProps): JSX.Element;
